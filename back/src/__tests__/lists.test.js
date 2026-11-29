import request from "supertest";
import app from "../app.js";
import prisma from "../config/prisma.js";

describe("Lists API", () => {
  let tokenUserA;
  let tokenUserB;
  let listId;

  beforeAll(async () => {
    await prisma.attachment.deleteMany();
    await prisma.taskTag.deleteMany();
    await prisma.task.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.list.deleteMany();
    await prisma.user.deleteMany();

    const resA = await request(app).post("/api/auth/register").send({
      name: "List User A",
      email: "listA@test.com",
      password: "password123",
    });
    tokenUserA = resA.body.data.token;

    const resB = await request(app).post("/api/auth/register").send({
      name: "List User B",
      email: "listB@test.com",
      password: "password123",
    });
    tokenUserB = resB.body.data.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it("deve criar uma nova lista", async () => {
    const res = await request(app)
      .post("/api/lists")
      .set("Authorization", `Bearer ${tokenUserA}`)
      .send({ name: "Trabalho" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("id");
    expect(res.body.data.name).toBe("Trabalho");
    listId = res.body.data.id;
  });

  it("deve listar apenas as listas do usuário autenticado", async () => {
    const res = await request(app)
      .get("/api/lists")
      .set("Authorization", `Bearer ${tokenUserB}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(0);
  });

  it("não deve permitir que outro usuário acesse ou altere a lista", async () => {
    const getRes = await request(app)
      .get(`/api/lists/${listId}`)
      .set("Authorization", `Bearer ${tokenUserB}`);
    expect(getRes.status).toBe(404);

    const putRes = await request(app)
      .put(`/api/lists/${listId}`)
      .set("Authorization", `Bearer ${tokenUserB}`)
      .send({ name: "Hackeada" });
    expect(putRes.status).toBe(404);
  });

  it("deve atualizar e excluir a lista do próprio usuário", async () => {
    const putRes = await request(app)
      .put(`/api/lists/${listId}`)
      .set("Authorization", `Bearer ${tokenUserA}`)
      .send({ name: "Trabalho Atualizado" });

    expect(putRes.status).toBe(200);
    expect(putRes.body.success).toBe(true);
    expect(putRes.body.data.name).toBe("Trabalho Atualizado");

    const delRes = await request(app)
      .delete(`/api/lists/${listId}`)
      .set("Authorization", `Bearer ${tokenUserA}`);

    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);
  });
});
