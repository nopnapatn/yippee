export const EMPLOYEE_SHEET = "Employees";
export const KUDOS_SHEET = "Kudos";

export const EMPLOYEE_COLUMNS = ["id", "name", "department", "avatar"] as const;
export const KUDOS_COLUMNS = [
  "id",
  "from_name",
  "to_name",
  "message",
  "category",
  "reactions",
  "created_at",
] as const;

/** Seed rows written to the Employees worksheet when it has no people yet. */
export const SAMPLE_EMPLOYEES = [
  { id: "emp_neuw", name: "Nopnapat Norasri", department: "", avatar: "" },
  { id: "emp_ina", name: "Iyana Songklod", department: "", avatar: "" },
  { id: "emp_min", name: "Nathasinee Peechaphand", department: "", avatar: "" },
  { id: "emp_pun", name: "Spun Singnoi", department: "", avatar: "" },
  {
    id: "emp_chain",
    name: "Thanaboriboon Chorkate Apipatsakul",
    department: "",
    avatar: "",
  },
] as const;
