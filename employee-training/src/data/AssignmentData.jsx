export const employees = [
  { id: 1, name: "Rahul Sharma" },
  { id: 2, name: "Priya Singh" },
  { id: 3, name: "Amit Kumar" },
  { id: 4, name: "Neha Verma" },
];

export const trainingOptions = [
  { id: 1, title: "React JS Fundamentals" },
  { id: 2, title: "Node.js & Express" },
  { id: 3, title: "JavaScript Advanced" },
  { id: 4, title: "MongoDB Basics" },
];

export const initialAssignments = [
  {
    id: 1,
    employeeId: 1,
    trainingId: 1,
    assignedDate: "2026-11-20",
    dueDate: "2026-12-05",
    status: "in-progress",
  },
  {
    id: 2,
    employeeId: 2,
    trainingId: 2,
    assignedDate: "2026-11-21",
    dueDate: "2026-12-10",
    status: "pending",
  },
  {
    id: 3,
    employeeId: 3,
    trainingId: 3,
    assignedDate: "2026-11-15",
    dueDate: "2026-11-25",
    status: "completed",
  },
];

export const emptyAssignmentForm = {
  employeeId: "",
  trainingId: "",
  assignedDate: "",
  dueDate: "",
  status: "pending",
};
