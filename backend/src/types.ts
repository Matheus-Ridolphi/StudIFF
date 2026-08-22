export type Role = "ALUNO" | "MONITOR" | "PROFESSOR" | "ADMIN";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  disciplineIds: string[];
};

export type PublicUser = Omit<User, "passwordHash">;

export type Discipline = {
  id: string;
  code: string;
  name: string;
  course: string;
};

export type Slot = {
  id: string;
  monitorId: string;
  disciplineId: string;
  date: string;
  startTime: string;
  endTime: string;
};

export type RequestStatus = "PENDENTE" | "ACEITA" | "RECUSADA";

export type TutoringRequest = {
  id: string;
  studentId: string;
  monitorId: string;
  disciplineId: string;
  slotId: string;
  message: string;
  status: RequestStatus;
  meetingLink: string | null;
  rejectionReason: string | null;
  createdAt: string;
};

export type Question = {
  id: string;
  studentId: string;
  disciplineId: string;
  title: string;
  body: string;
  createdAt: string;
};

export type Answer = {
  id: string;
  questionId: string;
  monitorId: string;
  body: string;
  createdAt: string;
};
