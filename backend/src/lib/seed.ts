import bcrypt from "bcryptjs";
import { readJson, writeJson } from "./jsonDb.js";
import type { Answer, Discipline, Question, Slot, TutoringRequest, User } from "../types.js";

const USERS_FILE = "users.json";
const DISCIPLINES_FILE = "disciplines.json";
const SLOTS_FILE = "slots.json";
const REQUESTS_FILE = "requests.json";
const QUESTIONS_FILE = "questions.json";
const ANSWERS_FILE = "answers.json";

function futureDate(daysFromNow: number) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toISOString().slice(0, 10);
}

export async function seedDatabase() {
  let disciplines = await readJson<Discipline[]>(DISCIPLINES_FILE, []);

  if (disciplines.length === 0) {
    disciplines = [
      { id: "disc-poo", code: "SI201", name: "Programação Orientada a Objetos", course: "Sistemas de Informação" },
      { id: "disc-bd", code: "SI202", name: "Banco de Dados I", course: "Sistemas de Informação" },
      { id: "disc-ed", code: "SI203", name: "Estrutura de Dados", course: "Sistemas de Informação" }
    ];
    await writeJson(DISCIPLINES_FILE, disciplines);
  }

  let users = await readJson<User[]>(USERS_FILE, []);

  if (users.length === 0) {
    users = [
      {
        id: "user-admin",
        name: "Administrador StudIFF",
        email: "admin@studiff.com",
        passwordHash: await bcrypt.hash("Admin123!", 10),
        role: "ADMIN",
        disciplineIds: []
      },
      {
        id: "user-professor",
        name: "Prof. Carlos Mendes",
        email: "professor@studiff.com",
        passwordHash: await bcrypt.hash("Professor123!", 10),
        role: "PROFESSOR",
        disciplineIds: ["disc-poo", "disc-bd", "disc-ed"]
      },
      {
        id: "user-monitor",
        name: "Ana Beatriz",
        email: "monitor@studiff.com",
        passwordHash: await bcrypt.hash("Monitor123!", 10),
        role: "MONITOR",
        disciplineIds: ["disc-poo", "disc-bd"]
      },
      {
        id: "user-monitor-2",
        name: "Lucas Ferreira",
        email: "lucas.monitor@studiff.com",
        passwordHash: await bcrypt.hash("Monitor123!", 10),
        role: "MONITOR",
        disciplineIds: ["disc-ed"]
      },
      {
        id: "user-aluno",
        name: "João Silva",
        email: "aluno@studiff.com",
        passwordHash: await bcrypt.hash("Aluno123!", 10),
        role: "ALUNO",
        disciplineIds: []
      }
    ];
    await writeJson(USERS_FILE, users);
  }

  let slots = await readJson<Slot[]>(SLOTS_FILE, []);
  const today = new Date().toISOString().slice(0, 10);
  const hasFutureSlot = slots.some((slot) => slot.date >= today);

  if (!hasFutureSlot) {
    slots = [
      { id: `slot-${Date.now()}-1`, monitorId: "user-monitor", disciplineId: "disc-poo", date: futureDate(1), startTime: "14:00", endTime: "15:00" },
      { id: `slot-${Date.now()}-2`, monitorId: "user-monitor", disciplineId: "disc-poo", date: futureDate(2), startTime: "10:00", endTime: "11:00" },
      { id: `slot-${Date.now()}-3`, monitorId: "user-monitor", disciplineId: "disc-bd", date: futureDate(3), startTime: "16:00", endTime: "17:00" },
      { id: `slot-${Date.now()}-4`, monitorId: "user-monitor-2", disciplineId: "disc-ed", date: futureDate(2), startTime: "15:00", endTime: "16:00" }
    ];
    await writeJson(SLOTS_FILE, slots);
  }

  const requests = await readJson<TutoringRequest[]>(REQUESTS_FILE, []);
  await writeJson(REQUESTS_FILE, requests);

  let questions = await readJson<Question[]>(QUESTIONS_FILE, []);
  if (questions.length === 0) {
    questions = [
      {
        id: "question-demo-1",
        studentId: "user-aluno",
        disciplineId: "disc-poo",
        title: "Qual a diferença entre classe abstrata e interface?",
        body: "Estou com dúvida sobre quando usar uma classe abstrata e quando usar uma interface em Java.",
        createdAt: new Date().toISOString()
      }
    ];
    await writeJson(QUESTIONS_FILE, questions);
  }

  let answers = await readJson<Answer[]>(ANSWERS_FILE, []);
  if (answers.length === 0) {
    answers = [
      {
        id: "answer-demo-1",
        questionId: "question-demo-1",
        monitorId: "user-monitor",
        body: "Uma interface define principalmente um contrato. Uma classe abstrata também pode compartilhar estado e implementação entre classes relacionadas.",
        createdAt: new Date().toISOString()
      }
    ];
    await writeJson(ANSWERS_FILE, answers);
  }
}
