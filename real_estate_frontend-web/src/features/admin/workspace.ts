import { createContext, use } from "react";
import type { Workspace } from "../../services/api/admin/adminApi";

export const WorkspaceContext = createContext<{ workspace?: Workspace; refresh: () => void }>({ refresh: () => {} });
export const useWorkspace = () => use(WorkspaceContext);
