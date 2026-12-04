
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function StudentVerificationForm({
  verification,
  onSubmitted,
}) {
  const [institution, setInstitution] = useState(
    verification?.institution_name || ""
  );
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isRejected = verification?.status === "rejected";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!institution.trim()) {
      setError("Please enter your institution name.");
      return;
    }

    if (!file) {
      setError("Please upload your college ID card.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a JPG, PNG, or PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      return;
    }

    setLoading(true);

    try {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Please sign in again.");
      }

      const extension = file.name.split(".").pop().toLowerCase();
      const documentPath =
        `${user.id}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("student-id-cards")
        .upload(documentPath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const applicationData = {
        user_id: user.id,
        institution_name: institution.trim(),
        document_path: documentPath,
        status: "pending",
        reviewed_by: null,
        reviewed_at: null,
        rejection_reason: null,
      };

      let result;

      if (isRejected) {
        result = await supabase
          .from("student_verifications")
          .update(applicationData)
          .eq("user_id", user.id)
          .eq("status", "rejected");
      } else {
        result = await supabase
          .from("student_verifications")
          .insert(applicationData);
      }

      if (result.error) throw result.error;

      setSuccess("Your verification application was submitted!");
      setFile(null);

      if (onSubmitted) onSubmitted();
    } catch (err) {
      console.error("Verification submission error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="verification-form">
      <h3>Student Verification</h3>
      <p>
        Verify your student identity to unlock all SkillSync features.
      </p>

      {isRejected && verification?.rejection_reason && (
        <div className="verification-error">
          <strong>Reason for rejection:</strong>
          <p>{verification.rejection_reason}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <label htmlFor="institution-name">
          Institution / University Name
        </label>

        <input
          id="institution-name"
          type="text"
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          placeholder="Enter your college or university name"
          required
        />

        <label htmlFor="student-id">
          Upload College ID Card
        </label>

        <input
          id="student-id"
          type="file"
          accept=".jpg,.jpeg,.png,.pdf"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          required
        />

        <small>JPG, PNG or PDF · Maximum size 5 MB</small>

        {error && (
          <p className="verification-error">{error}</p>
        )}

        {success && (
          <p className="verification-success">{success}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? "Submitting..."
            : isRejected
              ? "Resubmit for Verification"
              : "Submit for Verification"}
        </button>
      </form>
    </div>
  );
}
