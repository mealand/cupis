import { useAuth } from "../../context/AuthContext";

/**
 * Renders children only if the current user's role
 * is included in the allowed roles array.
 *
 * Usage:
 *   <PermissionGuard roles={["area_controller", "zonal_commander", "administrator"]}>
 *     <button>Assign Officer</button>
 *   </PermissionGuard>
 *
 * Optional fallback renders something else for unauthorized users:
 *   <PermissionGuard roles={["administrator"]} fallback={<span>No access</span>}>
 *     <button>Delete</button>
 *   </PermissionGuard>
 */
export default function PermissionGuard({ roles, children, fallback = null }) {
  const { role } = useAuth();
  if (!role || !roles.includes(role)) return fallback;
  return children;
}