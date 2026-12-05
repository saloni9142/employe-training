export const initialTrainings = [
  {
    id: 1,
    title: "React JS Fundamentals",
    description: "Learn React components, props, state and hooks.",
    category: "Frontend Development",
    trainer: "Rahul Sharma",
    duration: "4 Weeks",
    topics: ["React Basics", "Components", "Hooks"],
    status: "Ongoing",
  },
  {
    id: 2,
    title: "Node.js & Express",
    description: "Learn backend development and REST APIs.",
    category: "Backend Development",
    trainer: "Amit Verma",
    duration: "6 Weeks",
    topics: ["Node Basics", "Express", "REST API"],
    status: "Upcoming",
  },
  {
    id: 3,
    title: "Database Management",
    description: "Learn MongoDB and SQL.",
    category: "Database",
    trainer: "Neha Gupta",
    duration: "5 Weeks",
    topics: ["MongoDB", "SQL", "Database Basics"],
    status: "Completed",
  },
];

export const emptyTrainingForm = {
  title: "",
  description: "",
  category: "Frontend Development",
  trainer: "",
  duration: "",
  topics: [],
  status: "Upcoming",
};

export const getStatusStyle = (status) => {
  const styles = {
    Ongoing: "bg-amber-50 text-amber-700",
    Upcoming: "bg-blue-50 text-blue-700",
    Completed: "bg-green-50 text-green-700",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};