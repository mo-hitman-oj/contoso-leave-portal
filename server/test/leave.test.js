const request = require("supertest");
const jwt = require("jsonwebtoken");

jest.mock("../src/db", () => ({
  query: jest.fn(),
}));
jest.mock("../src/services/notify", () => ({
  notifyManager: jest.fn(),
  notifyEmployee: jest.fn(),
}));

const { query } = require("../src/db");
const app = require("../src/index");
const config = require("../src/config");

const token = jwt.sign({ id: 7, email: "rania.saleh@contoso.example", role: "employee" }, config.jwtSecret);

describe("leave routes", () => {
  beforeEach(() => query.mockReset());

  it("rejects requests without a session", async () => {
    const res = await request(app).get("/api/leave");
    expect(res.status).toBe(401);
  });

  it("lists my requests", async () => {
    query.mockResolvedValueOnce([{ id: 1, type: "annual", days: 2 }]);
    const res = await request(app).get("/api/leave").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it("rejects an unknown leave type", async () => {
    const res = await request(app)
      .post("/api/leave")
      .set("Authorization", `Bearer ${token}`)
      .send({ type: "holiday", days: 1 });
    expect(res.status).toBe(400);
  });

  it("hides another employee's request", async () => {
    query.mockResolvedValueOnce([{ id: 9, employee_id: 12, manager_id: 30 }]);
    const res = await request(app).get("/api/leave/9").set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
