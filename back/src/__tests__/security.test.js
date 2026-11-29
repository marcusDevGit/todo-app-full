import request from "supertest";
import fs from "fs";
import app from "../app.js";
import prisma from "../config/prisma.js";

describe("Security & Isolation API", () => {
  let tokenA;
  let tokenB;
  let taskAId;
  let tagAId;
  let fileAId;
  const uploadedFiles = [];

  beforeAll(async () => {
    await prisma.attachment.deleteMany();
    await prisma.taskTag.deleteMany();
    await prisma.task.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.list.deleteMany();
    await prisma.user.deleteMany();

    const resA = await request(app).post("/api/auth/register").send({
      name: "Sec User A",
      email: "secA@test.com",
      password: "password123",
    });
    tokenA = resA.body.data.token;

    const resB = await request(app).post("/api/auth/register").send({
      name: "Sec User B",
      email: "secB@test.com",
      password: "password123",
    });
    tokenB = resB.body.data.token;

    const taskRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ title: "Tarefa Privada A", status: "in_progress" });
    taskAId = taskRes.body.data.id;

    const tagRes = await request(app)
      .post("/api/tags")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ name: "PrivadaA" });
    tagAId = tagRes.body.data.id;

    fs.writeFileSync("sec-test.txt", "conteudo privado");
    const fileRes = await request(app)
      .post(`/api/files/${taskAId}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .attach("file", "sec-test.txt");
    fileAId = fileRes.body.data.id;
    if (fileRes.body?.data?.url) {
      uploadedFiles.push(fileRes.body.data.url);
    }
  });

  afterAll(async () => {
    if (fs.existsSync("sec-test.txt")) {
      fs.unlinkSync("sec-test.txt");
    }
    for (const fileUrl of uploadedFiles) {
      const filePath = `src${fileUrl}`;
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
    await prisma.$disconnect();
  });

  it("deve bloquear IDOR em arquivos de outro usuário", async () => {
    const listRes = await request(app)
      .get(`/api/files/${taskAId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(listRes.status).toBe(404);

    const downloadRes = await request(app)
      .get(`/api/files/download/${fileAId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(downloadRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/files/${fileAId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(delRes.status).toBe(404);
  });

  it("deve isolar tags por usuário", async () => {
    const listRes = await request(app)
      .get("/api/tags")
      .set("Authorization", `Bearer ${tokenB}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(0);

    const delRes = await request(app)
      .delete(`/api/tags/${tagAId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(delRes.status).toBe(404);
  });

  it("deve filtrar corretamente tarefas com status in_progress", async () => {
    const searchRes = await request(app)
      .get("/api/tasks/search")
      .query({ status: "in_progress" })
      .set("Authorization", `Bearer ${tokenA}`);

    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data).toHaveLength(1);
    expect(searchRes.body.data[0].id).toBe(taskAId);
  });

  it("deve deletar tarefa pai com anexo e cascata sem erro de FK", async () => {
    const delRes = await request(app)
      .delete(`/api/tasks/${taskAId}`)
      .set("Authorization", `Bearer ${tokenA}`);

    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);
  });
});
