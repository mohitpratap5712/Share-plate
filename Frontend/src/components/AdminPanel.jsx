import { formatDate } from "../utils/donations.js";

export default function AdminPanel({
  users,
  currentUserId,
  busyUserId,
  onUpdateUserStatus,
}) {
  return (
    <section className="admin-people" aria-label="Admin panel member management">
        <div className="listing-heading">
          <div>
            <span className="section-kicker">YOUR SHAREPLATE COMMUNITY</span>
            <h2>Members</h2>
          </div>
          <span className="member-count">{users.length} total</span>
        </div>
        <div className="member-list">
          {users.map((member) => {
            const verificationEligible = ["donor", "NGO"].includes(
              member.role,
            );
            const canManage =
              member._id !== currentUserId && member.role !== "Admin";
            const joinedAt = member.createdAt
              ? formatDate(member.createdAt, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "Date unavailable";
            return (
              <div
                className={`member-row ${member.isBlocked ? "member-row-blocked" : ""}`}
                key={member._id}
              >
                <span className="member-avatar">
                  {member.name?.[0]?.toUpperCase() || "?"}
                </span>
                <span className="member-name">
                  <strong>
                    {member.name}
                    {member.isVerified && (
                      <span
                        className="verified-tick"
                        title="Verified donor or NGO"
                        aria-label="Verified"
                      >
                        ✓
                      </span>
                    )}
                  </strong>
                  <small>{member.email}</small>
                </span>
                <span className="member-role">
                  {member.role === "NGO"
                    ? "NGO / nonprofit"
                    : member.role.replace("_", " ")}
                </span>
                <span className="member-joined">
                  <small>JOINED</small>
                  {joinedAt}
                </span>
                <span
                  className={`member-status ${member.isBlocked ? "blocked" : ""}`}
                >
                  {member.isBlocked ? "Blocked" : "Active"}
                </span>
                {canManage && (
                  <span className="member-controls">
                    {verificationEligible && (
                      <button
                        className="member-action verify-action"
                        disabled={busyUserId === member._id}
                        onClick={() =>
                          onUpdateUserStatus(member, {
                            isVerified: !member.isVerified,
                          })
                        }
                      >
                        {member.isVerified ? "Remove tick" : "Verify"}
                      </button>
                    )}
                    <button
                      className={`member-action ${member.isBlocked ? "unblock-action" : "block-action"}`}
                      disabled={busyUserId === member._id}
                      onClick={() =>
                        onUpdateUserStatus(member, {
                          isBlocked: !member.isBlocked,
                        })
                      }
                    >
                      {busyUserId === member._id
                        ? "Saving…"
                        : member.isBlocked
                          ? "Unblock"
                          : "Block"}
                    </button>
                  </span>
                )}
              </div>
            );
          })}
          {users.length === 0 && (
            <p className="empty-members">No community members to show.</p>
          )}
        </div>
    </section>
  );
}
