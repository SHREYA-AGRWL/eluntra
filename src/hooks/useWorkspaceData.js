import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import indianInstitutions from "../data/indianInstitutions.json";
import { EMPTY_PROFILE, mapProfileRow } from "../data/appConfig";
import { supabase } from "../supabase";

export function useWorkspaceData({ userId, isAdmin, onToast, onNeedProfile }) {
  const [institutions, setInstitutions] = useState(indianInstitutions);
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileExists, setProfileExists] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [connectionActionLoading, setConnectionActionLoading] = useState("");
  const institutionRequestInFlight = useRef(false);

  const refreshInstitutions = useCallback(async () => {
    if (!userId) {
      setInstitutions(indianInstitutions);
      return;
    }
    const { data, error } = await supabase
      .from("institutions")
      .select("id, name, city, state")
      .eq("is_active", true)
      .order("name", { ascending: true });
    if (error) {
      console.error("Institution loading failed:", error.message);
      setInstitutions(indianInstitutions);
    } else {
      setInstitutions(data || []);
    }
  }, [userId]);

  useEffect(() => {
    refreshInstitutions();
  }, [refreshInstitutions]);

  useEffect(() => {
    if (!userId) {
      setProfile(EMPTY_PROFILE);
      setProfileExists(false);
      setProfileLoading(false);
      return;
    }
    let cancelled = false;
    async function loadProfile() {
      setProfileLoading(true);
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        console.error("Profile loading failed:", error.message);
        onToast(`Couldn't load profile: ${error.message}`);
      } else if (data) {
        setProfile(mapProfileRow(data));
        setProfileExists(true);
      } else {
        setProfile(EMPTY_PROFILE);
        setProfileExists(false);
        onNeedProfile?.();
      }
      setProfileLoading(false);
    }
    loadProfile();
    return () => { cancelled = true; };
  }, [userId, onToast, onNeedProfile]);

  useEffect(() => {
    if (!userId) {
      setStudents([]);
      setStudentsLoading(false);
      return;
    }
    let cancelled = false;
    async function loadStudents() {
      setStudentsLoading(true);
      setStudentsError("");
      const { data, error } = await supabase
        .from("profiles")
        .select("id, name, college, course, branch, year, bio, headline, linkedin_url, github_url, portfolio_url, experience, certifications, achievements, skills, interests, availability, avatar_id")
        .order("name", { ascending: true });
      if (cancelled) return;
      if (error) {
        console.error("Student loading failed:", error.message);
        setStudentsError(error.message);
        setStudents([]);
      } else {
        setStudents(data || []);
      }
      setStudentsLoading(false);
    }
    loadStudents();
    return () => { cancelled = true; };
  }, [userId, isAdmin]);

  useEffect(() => {
    if (!userId) {
      setConnectionRequests([]);
      setConnectionsLoading(false);
      return;
    }
    let cancelled = false;
    async function loadRequests() {
      setConnectionsLoading(true);
      const { data, error } = await supabase
        .from("connection_requests")
        .select("*")
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (error) {
        console.error("Connection request loading failed:", error.message);
        onToast(`Couldn't load connection requests: ${error.message}`);
      } else {
        setConnectionRequests(data || []);
      }
      setConnectionsLoading(false);
    }
    loadRequests();
    return () => { cancelled = true; };
  }, [userId, isAdmin, onToast]);

  async function requestInstitution(institutionName, city = "", state = "") {
    const name = (institutionName || "").trim().replace(/\s+/g, " ");
    if (!userId) return onToast("Please sign in first.");
    if (!name) return onToast("Please enter an institution name.");
    if (!city.trim() || !state.trim()) return onToast("Please provide the college city and state.");
    if (name.length < 3 || name.length > 200) {
      return onToast("Institution name must be between 3 and 200 characters.");
    }
    const alreadyListed = institutions.some(
      (inst) => (inst.name || "").trim().toLowerCase() === name.toLowerCase()
    );
    if (alreadyListed) {
      return onToast("This institution is already in the directory. Please select it from the list.");
    }
    if (institutionRequestInFlight.current) return;
    institutionRequestInFlight.current = true;
    try {
      const escapedName = name.replace(/[\\%_]/g, "\\$&");
      const { data: existingRows, error: lookupError } = await supabase
        .from("institution_requests")
        .select("id, status")
        .eq("user_id", userId)
        .ilike("institution_name", escapedName)
        .limit(1);
      if (lookupError) throw lookupError;
      if (existingRows?.length > 0) {
        onToast(
          existingRows[0].status === "approved"
            ? "This institution has already been approved."
            : "You have already requested this institution."
        );
        return;
      }
      const { error } = await supabase.from("institution_requests").insert({
        user_id: userId,
        institution_name: name,
        city: city.trim(),
        state: state.trim(),
        status: "pending",
      });
      if (error) {
        if (error.code === "23505") return onToast("You have already requested this institution.");
        throw error;
      }
      onToast("Institution request submitted! We'll review it and add it to the directory.");
    } catch (error) {
      console.error("Institution request failed:", error);
      onToast(
        error?.code === "42501"
          ? "You don't have permission to submit this request. Please sign in again and retry."
          : `Couldn't submit request: ${error?.message || "Unknown error"}`
      );
    } finally {
      institutionRequestInFlight.current = false;
    }
  }

  async function saveProfile(event, profileStep, onSaved) {
    event?.preventDefault();
    if (profileStep !== 4 || saving) return;
    if (!userId) return onToast("Please sign in first.");
    if (!profile.name.trim()) return onToast("Please enter your name.");
    setSaving(true);
    const payload = {
      id: userId,
      avatar_id: profile.avatar_id || null,
      name: profile.name.trim(),
      college: profile.college.trim(),
      course: profile.course.trim(),
      branch: profile.branch.trim(),
      year: profile.year || null,
      bio: profile.bio.trim(),
      headline: profile.headline?.trim() || null,
      linkedin_url: profile.linkedin_url?.trim() || null,
      github_url: profile.github_url?.trim() || null,
      portfolio_url: profile.portfolio_url?.trim() || null,
      experience: Array.isArray(profile.experience) ? profile.experience : [],
      certifications: Array.isArray(profile.certifications) ? profile.certifications : [],
      achievements: Array.isArray(profile.achievements) ? profile.achievements : [],
      skills: profile.skills,
      interests: profile.interests,
      availability: profile.availability || "Flexible",
    };
    try {
      const { data, error } = await supabase
        .from("profiles")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();
      if (error) throw error;
      setProfile(mapProfileRow(data));
      setProfileExists(true);
      onSaved?.();
      onToast("Profile saved successfully!");
      const { data: refreshed, error: refreshError } = await supabase
        .from("profiles")
        .select("id, name, college, course, branch, year, bio, headline, linkedin_url, github_url, portfolio_url, experience, certifications, achievements, skills, interests, availability, avatar_id")
        .order("name", { ascending: true });
      if (!refreshError) setStudents(refreshed || []);
    } catch (error) {
      console.error("Profile save failed:", error);
      onToast(`Couldn't save profile: ${error.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function sendConnectionRequest(receiverId) {
    if (!userId || !receiverId) return;
    const existing = connectionRequests.find(
      (request) =>
        (request.sender_id === userId && request.receiver_id === receiverId) ||
        (request.sender_id === receiverId && request.receiver_id === userId)
    );
    if (existing) {
      onToast(
        existing.status === "accepted"
          ? "You're already connected."
          : existing.status === "pending"
            ? "A connection request already exists."
            : "A previous request exists between these students."
      );
      return;
    }
    setConnectionActionLoading(receiverId);
    try {
      const { data, error } = await supabase
        .from("connection_requests")
        .insert({ sender_id: userId, receiver_id: receiverId, status: "pending" })
        .select()
        .single();
      if (error) throw error;
      setConnectionRequests((current) => [data, ...current]);
      onToast("Connection request sent!");
    } catch (error) {
      console.error("Sending request failed:", error);
      onToast(`Couldn't send request: ${error.message}`);
    } finally {
      setConnectionActionLoading("");
    }
  }

  async function respondToConnectionRequest(requestId, status) {
    if (!userId || !["accepted", "rejected"].includes(status)) return;
    const request = connectionRequests.find((item) => item.id === requestId);
    if (!request || request.receiver_id !== userId || request.status !== "pending") {
      return onToast("This request cannot be updated.");
    }
    setConnectionActionLoading(requestId);
    try {
      const { data, error } = await supabase
        .from("connection_requests")
        .update({ status })
        .eq("id", requestId)
        .eq("receiver_id", userId)
        .eq("status", "pending")
        .select()
        .single();
      if (error) throw error;
      setConnectionRequests((current) =>
        current.map((item) => (item.id === requestId ? data : item))
      );
      onToast(status === "accepted" ? "Connection accepted!" : "Connection request rejected.");
    } catch (error) {
      console.error("Updating request failed:", error);
      onToast(`Couldn't update request: ${error.message}`);
    } finally {
      setConnectionActionLoading("");
    }
  }

  function toggleArrayValue(field, value) {
    setProfile((current) => {
      const values = current[field] || [];
      const updated = values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
      return { ...current, [field]: updated };
    });
  }

  const otherStudents = useMemo(
    () => students.filter((student) => student.id !== userId),
    [students, userId]
  );

  const incomingRequests = useMemo(
    () => connectionRequests.filter((r) => r.receiver_id === userId && r.status === "pending"),
    [connectionRequests, userId]
  );

  const sentRequests = useMemo(
    () => connectionRequests.filter((r) => r.sender_id === userId && r.status === "pending"),
    [connectionRequests, userId]
  );

  return {
    institutions,
    refreshInstitutions,
    profile,
    setProfile,
    profileExists,
    profileLoading,
    saving,
    students,
    otherStudents,
    studentsLoading,
    studentsError,
    connectionRequests,
    incomingRequests,
    sentRequests,
    connectionsLoading,
    connectionActionLoading,
    requestInstitution,
    saveProfile,
    sendConnectionRequest,
    respondToConnectionRequest,
    toggleArrayValue,
  };
}
