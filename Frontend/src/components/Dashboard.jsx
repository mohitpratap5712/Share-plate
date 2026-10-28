import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api from "../api.js";
import {
  DonationDetails,
  DonationForm,
  RequestModal,
} from "./DonationDialogs.jsx";
import AdminPanel from "./AdminPanel.jsx";
import { formatDate, getStatus } from "../utils/donations.js";

export default function Dashboard({ user, token }) {
  const [donations, setDonations] = useState([]);
  const [claims, setClaims] = useState([]);
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState(
    user.role === "donor"
      ? "mine"
      : user.role === "Admin"
        ? "all"
        : "available",
  );
  const [selected, setSelected] = useState(null);
  const [formDonation, setFormDonation] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [busyUserId, setBusyUserId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [requestsOpen, setRequestsOpen] = useState(false);
  const claimsRef = useRef([]);
  const loadedClaimsRef = useRef(false);
  const isAdmin = user.role === "Admin";
  const isDonor = user.role === "donor";
  const canCreateDonation = [
    "donor",
    "NGO",
    "user",
    "event_organization",
    "Admin",
  ].includes(user.role);
  const apiHeaders = { headers: { Authorization: `Bearer ${token}` } };

  const loadDashboard = useCallback(async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const [donationsResult, claimsResult, usersResult] =
        await Promise.allSettled([
          api.get("/donations", config),
          api.get("/claims", config),
          ...(isAdmin ? [api.get("/users", config)] : []),
        ]);
      const errors = [];
      if (donationsResult.status === "fulfilled") {
        setDonations(donationsResult.value.data.donations || []);
      } else {
        errors.push(
          donationsResult.reason.response?.data?.message ||
            "We could not load donation listings.",
        );
      }

      if (claimsResult.status === "rejected") {
        errors.push(
          claimsResult.reason.response?.data?.message ||
            "We could not load donation requests.",
        );
      } else {
        const nextClaims = claimsResult.value.data.claims || [];
        const previousClaims = claimsRef.current;
        const statusUpdates = nextClaims.filter(
          (claim) =>
            String(claim.organizationId) === String(user._id) &&
            ["accepted", "rejected"].includes(claim.status) &&
            previousClaims.find((previous) => previous._id === claim._id)
              ?.status === "pending",
        );
        if (statusUpdates.length) {
          const updated = statusUpdates[0];
          setNotice(
            updated.status === "accepted"
              ? `Good news! Your request for ${updated.donation?.foodName || "a donation"} was approved.`
              : `Your request for ${updated.donation?.foodName || "a donation"} was declined.`,
          );
        } else if (!loadedClaimsRef.current) {
          const decidedClaim = nextClaims.find(
            (claim) =>
              String(claim.organizationId) === String(user._id) &&
              ["accepted", "rejected"].includes(claim.status),
          );
          if (decidedClaim) {
            setNotice(
              decidedClaim.status === "accepted"
                ? `Good news! Your request for ${decidedClaim.donation?.foodName || "a donation"} was approved.`
                : `Your request for ${decidedClaim.donation?.foodName || "a donation"} was declined.`,
            );
          }
        }
        if (
          nextClaims.some(
            (claim) =>
              String(claim.donation?.donorId) === String(user._id) &&
              claim.status === "pending" &&
              !previousClaims.some((previous) => previous._id === claim._id),
          )
        ) {
          setRequestsOpen(true);
        }
        claimsRef.current = nextClaims;
        loadedClaimsRef.current = true;
        setClaims(nextClaims);
      }

      if (isAdmin) {
        if (usersResult.status === "fulfilled") {
          setUsers(usersResult.value.data.users || []);
        } else {
          errors.push(
            usersResult.reason.response?.data?.message ||
              "We could not load community members.",
          );
        }
      }

      setError(errors.join(" "));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We could not load dashboard data.",
      );
    }
  }, [isAdmin, token, user._id]);

  useEffect(() => {
    const fetchDashboard = async () => {
      await loadDashboard();
    };

    void fetchDashboard();
    const refresh = window.setInterval(() => {
      void fetchDashboard();
    }, 12000);
    return () => window.clearInterval(refresh);
  }, [loadDashboard]);

  const visibleDonations = useMemo(() => {
    if (filter === "mine")
      return donations.filter(
        (donation) => String(donation.donorId) === String(user._id),
      );
    if (filter === "available")
      return donations.filter(
        (donation) => getStatus(donation) === "available",
      );
    if (filter === "expired")
      return donations.filter((donation) => getStatus(donation) === "expired");
    return donations;
  }, [donations, filter, user._id]);
  const showingOtherFallback =
    filter === "available" &&
    visibleDonations.length === 0 &&
    donations.some((donation) =>
      ["claimed", "expired"].includes(getStatus(donation)),
    );
  const displayedDonations = showingOtherFallback
    ? donations.filter((donation) =>
        ["claimed", "expired"].includes(getStatus(donation)),
      )
    : visibleDonations;
  const incomingClaims = claims.filter(
    (claim) =>
      String(claim.donation?.donorId) === String(user._id) &&
      claim.status === "pending",
  );
  const claimStatusesByDonation = useMemo(() => {
    const statuses = new Map();
    for (const claim of claims) {
      const donationId = String(claim.donationId);
      const current = statuses.get(donationId) || new Set();
      current.add(claim.status);
      statuses.set(donationId, current);
    }
    return statuses;
  }, [claims]);

  async function saveDonation(values) {
    setBusy(true);
    setError("");
    try {
      const config = apiHeaders;
      if (formDonation)
        await api.put(`/donations/${formDonation._id}`, values, config);
      else await api.post("/donations", values, config);
      setFormDonation(undefined);
      setNotice(
        formDonation
          ? "Your listing has been updated."
          : "Your donation is now listed.",
      );
      await loadDashboard();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We could not save this donation. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function deleteDonation(donation) {
    if (!window.confirm(`Remove "${donation.foodName}" from Shareplate?`))
      return;
    setBusy(true);
    try {
      await api.delete(`/donations/${donation._id}`, apiHeaders);
      setSelected(null);
      setNotice("The listing has been removed.");
      await loadDashboard();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We could not remove this listing.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function claimDonation(donation) {
    setBusy(true);
    setError("");
    try {
      await api.post("/claim", { donationId: donation._id }, apiHeaders);
      setSelected(null);
      setNotice("Your request has been sent to the donor.");
      await loadDashboard();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We could not request this donation.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function respondToRequest(claim, status) {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(
        `/claims/${claim._id}/status`,
        { status },
        apiHeaders,
      );
      setNotice(
        status === "accepted"
          ? `You approved ${claim.requester?.name || "the request"} for ${claim.donation?.foodName || "your donation"}.`
          : `You declined the request for ${claim.donation?.foodName || "your donation"}.`,
      );
      await loadDashboard();
      if (status === "accepted" || data.success) {
        const hasPending = claimsRef.current.some(
          (item) =>
            String(item.donation?.donorId) === String(user._id) &&
            item.status === "pending",
        );
        if (!hasPending) setRequestsOpen(false);
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We could not respond to this request.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function updateUserStatus(member, changes) {
    const blocking =
      typeof changes.isBlocked === "boolean" && changes.isBlocked;
    if (
      blocking &&
      !window.confirm(
        `Block ${member.name} from using Shareplate? They will lose access immediately.`,
      )
    )
      return;

    setBusyUserId(member._id);
    setError("");
    try {
      const { data } = await api.patch(
        `/users/${member._id}/status`,
        changes,
        apiHeaders,
      );
      setNotice(
        changes.isBlocked !== undefined
          ? `${member.name} has been ${changes.isBlocked ? "blocked" : "unblocked"}.`
          : `${member.name}'s verification has been ${changes.isVerified ? "approved" : "removed"}.`,
      );
      setUsers((currentUsers) =>
        currentUsers.map((item) =>
          item._id === member._id ? data.user : item,
        ),
      );
      if (changes.isVerified !== undefined) {
        setDonations((currentDonations) =>
          currentDonations.map((donation) =>
            String(donation.donorId) === String(member._id) && donation.donor
              ? {
                  ...donation,
                  donor: {
                    ...donation.donor,
                    isVerified: data.user.isVerified,
                  },
                }
              : donation,
          ),
        );
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "We could not update this account.",
      );
    } finally {
      setBusyUserId("");
    }
  }

  const title = isAdmin
    ? "Admin dashboard"
    : isDonor
      ? "Your sharing space"
      : "Food near you";
  const subtitle = isAdmin
    ? "One view of the community and everything being shared."
    : isDonor
      ? "Every good thing you pass along makes a difference."
      : "See what your community has put on the table.";

  return (
    <main className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" />{" "}
            {isAdmin
              ? "COMMUNITY OVERVIEW"
              : `HELLO, ${user.name.split(" ")[0].toUpperCase()}`}
          </span>
          <h1>
            {title}
            <span>.</span>
          </h1>
          <p>{subtitle}</p>
        </div>
        <div className="dashboard-welcome-actions">
          {incomingClaims.length > 0 && (
            <button
              className="button button-outline"
              onClick={() => setRequestsOpen(true)}
            >
              Requests{" "}
              <span className="request-count">{incomingClaims.length}</span>
            </button>
          )}
          {canCreateDonation && (
            <button
              className="button button-green"
              onClick={() => {
                setError("");
                setFormDonation(null);
              }}
            >
              + Create donation
            </button>
          )}
        </div>
      </section>
      {error && !formDonation && (
        <p className="dashboard-error" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="dashboard-notice" role="status">
          {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            ×
          </button>
        </p>
      )}
      <div className="dashboard-stats">
        <div>
          <span>LISTINGS</span>
          <strong>{donations.length}</strong>
          <small>shared with the community</small>
        </div>
        <div>
          <span>AVAILABLE NOW</span>
          <strong>
            {donations.filter((item) => getStatus(item) === "available").length}
          </strong>
          <small>ready for their next stop</small>
        </div>
        {isAdmin && (
          <div>
            <span>CLAIMED</span>
            <strong>
              {donations.filter((item) => getStatus(item) === "claimed").length}
            </strong>
            <small>approved for collection</small>
          </div>
        )}
        {(isAdmin ||
          donations.some((item) => getStatus(item) === "expired")) && (
          <div>
            <span>EXPIRED LISTINGS</span>
            <strong>
              {donations.filter((item) => getStatus(item) === "expired").length}
            </strong>
            <small>kept for reference</small>
          </div>
        )}
        {isAdmin && (
          <div>
            <span>COMMUNITY MEMBERS</span>
            <strong>{users.length}</strong>
            <small>people making a difference</small>
          </div>
        )}
      </div>
      <section className="listing-section" id="donation-listings">
        <div className="listing-heading">
          <div>
            <span className="section-kicker">
              {isAdmin
                ? "ALL SHAREPLATE LISTINGS"
                : isDonor
                  ? "YOUR COMMUNITY BOARD"
                  : "FRESH FROM YOUR COMMUNITY"}
            </span>
            <h2>
              {showingOtherFallback
                ? "Previously shared donations"
                : filter === "mine"
                  ? "Your donations"
                  : filter === "available"
                    ? "Available donations"
                    : filter === "expired"
                      ? "Expired donations"
                      : "All donations"}
            </h2>
          </div>
          <div className="filter-tabs">
            {isDonor && (
              <button
                className={filter === "mine" ? "selected" : ""}
                onClick={() => setFilter("mine")}
              >
                My donations
              </button>
            )}
            <button
              className={filter === "available" ? "selected" : ""}
              onClick={() => setFilter("available")}
            >
              Available
            </button>
            <button
              className={filter === "expired" ? "selected" : ""}
              onClick={() => setFilter("expired")}
            >
              Expired
            </button>
            <button
              className={filter === "all" ? "selected" : ""}
              onClick={() => setFilter("all")}
            >
              All listings
            </button>
          </div>
        </div>
        {showingOtherFallback && (
          <p className="expired-fallback-note">
            No donations are available right now. Showing claimed and expired
            listings so you can still view their details.
          </p>
        )}
        {displayedDonations.length ? (
          <div className="donation-grid">
            {displayedDonations.map((donation) => {
              const status = getStatus(donation);
              const relatedClaimStatuses = [
                ...(claimStatusesByDonation.get(String(donation._id)) || []),
              ];
              return (
                <button
                  className="donation-card"
                  key={donation._id}
                  onClick={() => {
                    setSelected(donation);
                    setError("");
                  }}
                >
                  <div className="card-image">
                    {donation.imageUrl ? (
                      <img src={donation.imageUrl} alt="" />
                    ) : (
                      <div className="card-image-fallback">
                        <span>✿</span>
                      </div>
                    )}
                    <span className={`status-pill status-${status}`}>
                      {status}
                    </span>
                    {(isAdmin ||
                      String(donation.donorId) === String(user._id)) && (
                      <span className="card-owner">
                        {isAdmin ? "ADMIN VIEW" : "YOUR LISTING"}
                      </span>
                    )}
                  </div>
                  <div className="card-copy">
                    <div className="card-title-row">
                      <h3>{donation.foodName}</h3>
                      <span aria-hidden="true">↗</span>
                    </div>
                    <div className="donation-donor">
                      <span>Donated by</span>
                      <strong>
                        {donation.donor?.name || "Shareplate member"}
                        {donation.donor?.isVerified && (
                          <span
                            className="verified-tick"
                            title="Verified donor"
                            aria-label="Verified donor"
                          >
                            ✓
                          </span>
                        )}
                      </strong>
                    </div>
                    <p>
                      {donation.quantity} {donation.units} <i>·</i>{" "}
                      {donation.location}
                    </p>
                    {isAdmin && relatedClaimStatuses.length > 0 && (
                      <div className="admin-claim-statuses">
                        {relatedClaimStatuses.map((claimStatus) => (
                          <span
                            className={`claim-status-tag claim-status-${claimStatus}`}
                            key={claimStatus}
                          >
                            {claimStatus === "rejected"
                              ? "request rejected"
                              : `request ${claimStatus}`}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="card-date">
                      <span>BEST BEFORE</span>
                      <strong>
                        {formatDate(donation.consumeBY, {
                          month: "short",
                          day: "numeric",
                        })}
                      </strong>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <span>✳</span>
            <h3>
              {filter === "mine"
                ? "Your table is waiting."
                : filter === "expired"
                  ? "No expired listings."
                  : "Nothing on the table just yet."}
            </h3>
            <p>
              {filter === "expired"
                ? "Expired donations will remain here for reference."
                : isDonor
                  ? "Share your first donation to help good food find a new home."
                  : "Check back soon—your community may have something to share."}
            </p>
            {canCreateDonation && (
              <button
                className="button button-green"
                onClick={() => setFormDonation(null)}
              >
                Create a donation <span>↗</span>
              </button>
            )}
          </div>
        )}
      </section>
      {isAdmin && (
        <AdminPanel
          users={users}
          currentUserId={String(user._id)}
          busyUserId={busyUserId}
          onUpdateUserStatus={updateUserStatus}
        />
      )}
      {!isDonor && !isAdmin && claims.length > 0 && (
        <section className="my-requests">
          <div className="listing-heading">
            <div>
              <span className="section-kicker">YOUR FOOD REQUESTS</span>
              <h2>Request updates</h2>
            </div>
          </div>
          <div className="claim-status-list">
            {claims.map((claim) => (
              <article className="claim-status-card" key={claim._id}>
                <span className={`status-pill status-${claim.status}`}>
                  {claim.status}
                </span>
                <div>
                  <strong>{claim.donation?.foodName || "Donation"}</strong>
                  <small>
                    {claim.donation?.location || "Listing unavailable"}
                  </small>
                </div>
                <p>
                  {claim.status === "accepted"
                    ? "Your request was approved! Contact the donor to arrange pickup."
                    : claim.status === "rejected"
                      ? "This request was declined. You can browse other available food."
                      : "Waiting for the donor to review your request."}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
      {selected && (
        <DonationDetails
          donation={selected}
          user={user}
          userClaims={claims}
          onClose={() => setSelected(null)}
          onEdit={(donation) => {
            setSelected(null);
            setError("");
            setFormDonation(donation);
          }}
          onDelete={deleteDonation}
          onClaim={claimDonation}
          busy={busy}
        />
      )}
      {formDonation !== undefined && (
        <DonationForm
          donation={formDonation}
          onClose={() => {
            setFormDonation(undefined);
            setError("");
          }}
          onSave={saveDonation}
          busy={busy}
          error={error}
        />
      )}
      {incomingClaims.length > 0 && requestsOpen && (
        <RequestModal
          claims={incomingClaims}
          onClose={() => setRequestsOpen(false)}
          onRespond={respondToRequest}
          busy={busy}
        />
      )}
    </main>
  );
}
