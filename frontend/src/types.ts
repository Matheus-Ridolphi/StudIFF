export type Role = "ALUNO" | "MONITOR" | "PROFESSOR" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  disciplineIds: string[];
};

export type Discipline = {
  id: string;
  code: string;
  name: string;
  course: string;
  monitorCount?: number;
  futureSlotCount?: number;
};

export type Slot = {
  id: string;
  monitorId: string;
  disciplineId: string;
  date: string;
  startTime: string;
  endTime: string;
};

export type MonitorWithSlots = User & { slots: Slot[] };

export type RequestItem = {
  id: string;
  studentId: string;
  monitorId: string;
  disciplineId: string;
  slotId: string;
  message: string;
  status: "PENDENTE" | "ACEITA" | "RECUSADA";
  meetingLink: string | null;
  rejectionReason: string | null;
  createdAt: string;
  studentName: string;
  monitorName: string;
  disciplineName: string;
  slot: Slot | null;
};

export type QuestionItem = {
  id: string;
  studentId: string;
  disciplineId: string;
  title: string;
  body: string;
  createdAt: string;
  studentName: string;
  disciplineName: string;
  answers: Array<{
    id: string;
    monitorId: string;
    monitorName: string;
    body: string;
    createdAt: string;
  }>;
};
