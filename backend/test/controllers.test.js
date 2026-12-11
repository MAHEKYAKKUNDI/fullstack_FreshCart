import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { login, register, resetPassword } from "../controllers/authController.js";
import { saveCart } from "../controllers/cartController.js";
import { createCategory } from "../controllers/categoryController.js";
import { createCoupon } from "../controllers/couponController.js";
import { createOrder } from "../controllers/ordersController.js";
import { createPaymentOrder, verifyPayment } from "../controllers/paymentsController.js";
import { createProduct } from "../controllers/productController.js";

const testJwtSecret = "freshcart-tests-only-secret";
beforeEach(() => { process.env.JWT_SECRET = testJwtSecret; });

function response() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
}

test("register hashes the password and returns a signed customer token", async (t) => {
  t.mock.method(User, "findOne", async () => null);
  let savedUser;
  const userId = "65f100000000000000000001";
  t.mock.method(User, "create", async (record) => {
    savedUser = record;
    return { ...record, _id: { toString: () => userId }, role: "customer", tokenVersion: 0, addresses: [] };
  });
  const res = response();
  await register({ body: { name: "  Asha Rao ", email: "ASHA@example.com", password: "safe-pass-123" } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(savedUser.name, "Asha Rao");
  assert.equal(savedUser.email, "asha@example.com");
  assert.notEqual(savedUser.password, "safe-pass-123");
  assert.equal(await bcrypt.compare("safe-pass-123", savedUser.password), true);
  assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET).sub, userId);
  assert.equal(res.body.user.role, "customer");
});

test("register rejects malformed credentials before touching the database", async (t) => {
  const findUser = t.mock.method(User, "findOne", async () => null);
  const res = response();
  await register({ body: { name: "Asha", email: "not-an-email", password: "short" } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(findUser.mock.callCount(), 0);
});

test("login verifies a bcrypt password and issues a token", async (t) => {
  const userId = "65f100000000000000000002";
  const user = {
    _id: { toString: () => userId }, email: "asha@example.com", name: "Asha Rao",
    role: "customer", tokenVersion: 2, addresses: [], password: await bcrypt.hash("safe-pass-123", 4),
  };
  t.mock.method(User, "findOne", () => ({ select: async () => user }));
  const res = response();
  await login({ body: { email: "ASHA@example.com", password: "safe-pass-123" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(jwt.verify(res.body.token, process.env.JWT_SECRET).tokenVersion, 2);
  assert.equal(res.body.user.email, "asha@example.com");
});

test("invalid password reset token is rejected before database access", async (t) => {
  const findUser = t.mock.method(User, "findOne", async () => null);
  const res = response();
  await resetPassword({ body: { token: "bad-token", password: "safe-pass-123" } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(findUser.mock.callCount(), 0);
});

test("JWT middleware loads the signed-in account and checks its token version", async (t) => {
  const userId = "65f100000000000000000003";
  const user = { _id: userId, name: "Asha Rao", email: "asha@example.com", role: "customer", tokenVersion: 3 };
  t.mock.method(User, "findById", () => ({ select: async () => user }));
  const token = jwt.sign({ sub: userId, tokenVersion: 3 }, testJwtSecret);
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = response();
  let nextCalled = false;
  await requireAuth(req, res, () => { nextCalled = true; });
  assert.equal(nextCalled, true);
  assert.equal(req.user, user);
  assert.equal(res.statusCode, 200);
});

test("admin route guard rejects customers and allows admins", () => {
  const rejectRes = response();
  let customerPassed = false;
  requireRole("admin")({ user: { role: "customer" } }, rejectRes, () => { customerPassed = true; });
  assert.equal(rejectRes.statusCode, 403);
  assert.equal(customerPassed, false);
  let adminPassed = false;
  requireRole("admin")({ user: { role: "admin" } }, response(), () => { adminPassed = true; });
  assert.equal(adminPassed, true);
});

test("invalid cart, product, category, coupon, order, and payment requests fail validation", async () => {
  const cases = [
    [saveCart, { body: { items: [{ productId: "veg-tomato", quantity: 0 }] } }],
    [createProduct, { body: { id: "", name: "Tomato", price: -1 } }],
    [createCategory, { body: { name: "" } }],
    [createCoupon, { body: { code: "bad code", min: -1, value: 0, type: "unknown" } }],
    [createOrder, { body: {} }],
    [createPaymentOrder, { body: { items: [] } }],
    [verifyPayment, { body: {} }],
  ];
  for (const [handler, req] of cases) {
    const res = response();
    await handler(req, res);
    assert.equal(res.statusCode, 400, `${handler.name} should reject invalid input`);
    assert.equal(typeof res.body.message, "string");
  }
});
