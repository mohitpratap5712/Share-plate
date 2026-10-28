import { useState } from "react";
import { formatDate, getStatus } from "../utils/donations.js";

function DonationForm({ donation, onClose, onSave, busy, error }) {
  const [values, setValues] = useState({
    foodName: donation?.foodName || "",
    quantity: donation?.quantity || "",
    units: donation?.units || "servings",
    preparedAT: donation?.preparedAT ? donation.preparedAT.slice(0, 16) : "",
    consumeBY: donation?.consumeBY ? donation.consumeBY.slice(0, 16) : "",
    PickupDeadlines: donation?.PickupDeadlines
      ? donation.PickupDeadlines.slice(0, 16)
      : "",
    location: donation?.location || "",
    imageUrl: donation?.imageUrl || "",
    description: donation?.description || "",
  });
  const update = (key) => (event) =>
    setValues({ ...values, [key]: event.target.value });

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        className="modal donation-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(values);
        }}
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <span className="section-kicker">
          {donation ? "UPDATE YOUR LISTING" : "PASS IT ON"}
        </span>
        <h2>{donation ? "Edit donation" : "Create a donation"}</h2>
        <p className="form-intro">
          The more detail you share, the easier it is for someone to collect it.
        </p>
        <div className="field-grid">
          <label className="field-wide">
            What are you sharing?
            <input
              required
              value={values.foodName}
              onChange={update("foodName")}
              placeholder="e.g. Fresh vegetable soup"
            />
          </label>
          <label>
            How much?
            <input
              required
              value={values.quantity}
              onChange={update("quantity")}
              placeholder="e.g. 12"
            />
          </label>
          <label>
            Unit
            <input
              required
              value={values.units}
              onChange={update("units")}
              placeholder="servings, boxes…"
            />
          </label>
          <label>
            Prepared on
            <input
              required
              type="datetime-local"
              value={values.preparedAT}
              onChange={update("preparedAT")}
            />
          </label>
          <label>
            Best before
            <input
              required
              type="datetime-local"
              value={values.consumeBY}
              onChange={update("consumeBY")}
            />
          </label>
          <label className="field-wide">
            Pickup by
            <input
              required
              type="datetime-local"
              value={values.PickupDeadlines}
              onChange={update("PickupDeadlines")}
            />
          </label>
          <label className="field-wide">
            Pickup location
            <input
              required
              value={values.location}
              onChange={update("location")}
              placeholder="Address or neighbourhood"
            />
          </label>
          <label className="field-wide optional-label">
            Photo URL <span>optional</span>
            <input
              type="url"
              value={values.imageUrl}
              onChange={update("imageUrl")}
              placeholder="https://…"
            />
          </label>
          <label className="field-wide optional-label">
            A little more about it <span>optional</span>
            <textarea
              rows="3"
              value={values.description}
              onChange={update("description")}
              placeholder="Ingredients, storage notes, or pickup instructions"
            />
          </label>
        </div>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="modal-actions">
          <button
            type="button"
            className="button button-outline"
            onClick={onClose}
          >
            Cancel
          </button>
          <button className="button button-green" disabled={busy}>
            {busy ? "Saving…" : donation ? "Save changes" : "Post donation"}{" "}
            <span>↗</span>
          </button>
        </div>
      </form>
    </div>
  );
}

function DonationDetails({
  donation,
  user,
  userClaims = [],
  onClose,
  onEdit,
  onDelete,
  onClaim,
  busy,
}) {
  const canEdit =
    user &&
    (user.role === "Admin" || String(donation.donorId) === String(user._id));
  const myClaim = userClaims.find(
    (claim) =>
      String(claim.donationId) === String(donation._id) &&
      ["pending", "accepted"].includes(claim.status),
  );
  const canClaim =
    user &&
    ["user", "NGO", "event_organization"].includes(user.role) &&
    getStatus(donation) === "available" &&
    !myClaim;
  const status = getStatus(donation);
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <article className="modal detail-modal">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <div className="detail-image">
          {donation.imageUrl ? (
            <img src={donation.imageUrl} alt={donation.foodName} />
          ) : (
            <div className="detail-image-fallback">
              <span>✿</span>
              <b>
                Good food
                <br />
                going places.
              </b>
            </div>
          )}
          <span className={`status-pill status-${status}`}>{status}</span>
        </div>
        <div className="detail-content">
          <span className="section-kicker">A SHAREPLATE LISTING</span>
          <h2>{donation.foodName}</h2>
          <div className="detail-donor">
            <small>DONATED BY</small>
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
            {donation.donor?.organizationName && (
              <span>{donation.donor.organizationName}</span>
            )}
          </div>
          {donation.description && (
            <p className="detail-description">{donation.description}</p>
          )}
          <div className="detail-facts">
            <div>
              <small>AVAILABLE AMOUNT</small>
              <strong>
                {donation.quantity} {donation.units}
              </strong>
            </div>
            <div>
              <small>PREPARED</small>
              <strong>
                {formatDate(donation.preparedAT, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                ·{" "}
                {formatDate(donation.preparedAT, {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </strong>
            </div>
            <div>
              <small>BEST BEFORE</small>
              <strong>
                {formatDate(donation.consumeBY, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                ·{" "}
                {formatDate(donation.consumeBY, {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </strong>
            </div>
            <div>
              <small>PICKUP BY</small>
              <strong>
                {formatDate(donation.PickupDeadlines, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}{" "}
                ·{" "}
                {formatDate(donation.PickupDeadlines, {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </strong>
            </div>
            <div className="detail-location">
              <small>PICKUP LOCATION</small>
              <strong>{donation.location}</strong>
            </div>
          </div>
          <div className="modal-actions detail-actions">
            {canClaim && (
              <button
                className="button button-green"
                disabled={busy}
                onClick={() => onClaim(donation)}
              >
                {busy ? "Requesting…" : "Request this food"} <span>↗</span>
              </button>
            )}
            {myClaim && (
              <span className={`status-pill status-${myClaim.status}`}>
                Request {myClaim.status}
              </span>
            )}
            {canEdit && (
              <button
                className="button button-outline"
                onClick={() => onEdit(donation)}
              >
                Edit listing
              </button>
            )}
            {user?.role === "Admin" && (
              <button
                className="button button-danger"
                disabled={busy}
                onClick={() => onDelete(donation)}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

function RequestModal({ claims, onClose, onRespond, busy }) {
  const pendingClaims = claims.filter((claim) => claim.status === "pending");

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="requests-title"
      >
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          ×
        </button>
        <span className="section-kicker">YOUR FOOD IS NEEDED</span>
        <h2 id="requests-title">Donation requests</h2>
        <p className="form-intro">
          Review the people who would like to collect your food.
        </p>
        {pendingClaims.length ? (
          <div className="request-list">
            {pendingClaims.map((claim) => (
              <article className="request-card" key={claim._id}>
                <div className="request-card-heading">
                  <span className="request-avatar">
                    {claim.requester?.name?.[0]?.toUpperCase() || "N"}
                  </span>
                  <span>
                    <strong>
                      {claim.requester?.organizationName ||
                        claim.requester?.name ||
                        "Community member"}
                    </strong>
                    <small>
                      {claim.requester?.role === "NGO"
                        ? "NGO / nonprofit"
                        : claim.requester?.role?.replace("_", " ")}
                    </small>
                  </span>
                </div>
                <div className="request-food">
                  <span>REQUESTING</span>
                  <strong>
                    {claim.donation?.foodName || "Donation listing"}
                  </strong>
                  <small>
                    {claim.donation?.quantity} {claim.donation?.units} ·{" "}
                    {claim.donation?.location}
                  </small>
                </div>
                <p className="request-date">
                  Received{" "}
                  {formatDate(claim.createdAt, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
                <div className="request-actions">
                  <button
                    className="button button-outline"
                    disabled={busy}
                    onClick={() => onRespond(claim, "rejected")}
                  >
                    Decline
                  </button>
                  <button
                    className="button button-green"
                    disabled={busy}
                    onClick={() => onRespond(claim, "accepted")}
                  >
                    {busy ? "Saving…" : "Approve request"} <span>↗</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state request-empty">
            <span>✳</span>
            <h3>All caught up.</h3>
            <p>New requests for your donations will show up here.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export { DonationForm, DonationDetails, RequestModal };
