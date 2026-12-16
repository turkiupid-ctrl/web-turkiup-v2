import { useEffect, useState } from "react";
import PortalLayout from "../components/PortalLayout";
import { supabase } from "../../lib/supabaseClient";
import {
  AptitudeTestSection,
  CalendarSection,
  DashboardSection,
  ProfileSection,
} from "../components/PortalOverviewSections";
import {
  CampusesMajorsSection,
  ComparisonSection,
  OrderServiceSection,
  ReminderSection,
  ServiceHistorySection,
} from "../components/PortalExploreSections";
import {
  INITIAL_SERVICE_HISTORY,
  INITIAL_TEST_HISTORY,
  PORTAL_CAMPUSES,
  PORTAL_MAJORS,
} from "../data/portalMock";

export default function UserPortal() {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [profile, setProfile] = useState({});
  const [testQuota, setTestQuota] = useState(1);
  const [testHistory, setTestHistory] = useState(INITIAL_TEST_HISTORY);
  const [reminders, setReminders] = useState(["ankara", "metu"]);
  const [compareCampusIds, setCompareCampusIds] = useState(["ankara", "metu", "sakarya"]);
  const [compareMajorIds, setCompareMajorIds] = useState(["med-ankara", "ce-metu", "eng-sakarya"]);
  const [serviceHistory, setServiceHistory] = useState(INITIAL_SERVICE_HISTORY);
  const [campuses, setCampuses] = useState([]);
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState("");

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;
      const { data } = await supabase.from("users").select("*").eq("auth_user_id", user.id).maybeSingle();
      if (!active) return;
      if (!data) {
        setProfile({ name: user.user_metadata?.name || user.email?.split("@")[0] || "-", email: user.email || "-" });
        return;
      }
      setProfile((current) => ({
        ...current,
        ...data,
        name: data.name || user.user_metadata?.name || user.email?.split("@")[0] || "-",
        email: data.email || user.email || "-",
        postalCode: data.postal_code || "-",
        schoolCity: data.school_city || "-",
        educationStatus: data.education_status || "-",
        sourceOther: data.other_source || "-", 
      }));
    };
    loadProfile();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.title = "Portal Siswa | TurkiUp";
  }, []);

  useEffect(() => {
    let active = true;
    const loadCalendar = async () => {
      if (!supabase) {
        if (active) {
          setCalendarLoading(false);
          setCalendarError("Database belum tersedia.");
        }
        return;
      }
      const { data, error } = await supabase
        .from("schedules")
        .select("id, intake, start_date, end_date, announcement_date, documents, status, universities(id, title, name, slug, city, type, logo_url)")
        .order("start_date", { ascending: true });
      if (!active) return;
      if (error) {
        setCalendarError(`Jadwal tidak dapat dimuat: ${error.message}`);
        setCalendarLoading(false);
        return;
      }
      setCampuses((data || []).map((schedule) => {
        const university = schedule.universities || {};
        const openDate = schedule.start_date || null;
        const closeDate = schedule.end_date || null;
        const announcementDate = schedule.announcement_date || null;
        const now = new Date();
        const start = openDate ? new Date(openDate) : null;
        const end = closeDate ? new Date(closeDate) : null;
        const rawStatus = schedule.status || (start && now < start ? "Segera dibuka" : end && now > end ? "Ditutup" : "Sedang buka");
        const status = rawStatus === "Sedang buka" ? "Sedang Buka" : rawStatus === "Segera dibuka" ? "Segera Buka" : rawStatus;
        return {
          id: String(schedule.id),
          universityId: university.id,
          name: university.title || university.name || "Universitas",
          slug: university.slug,
          city: university.city || "-",
          type: university.type || "-",
          logo: university.logo || university.logo_url || "",
          openDate,
          closeDate,
          announcementDate,
          status,
          documents: Array.isArray(schedule.documents) ? schedule.documents : [],
        };
      }));
      setCalendarLoading(false);
    };
    loadCalendar();
    return () => { active = false; };
  }, []);

  const handleToggleReminder = (campusId) => {
    if (reminders.includes(campusId)) {
      setReminders((prev) => prev.filter((id) => id !== campusId));
      return { ok: true };
    }
    if (reminders.length >= 5) {
      return {
        ok: false,
        message: "Batas maksimal 5 universitas untuk reminder sudah tercapai. Hapus salah satu untuk menambah kampus baru.",
      };
    }
    setReminders((prev) => [...prev, campusId]);
    return { ok: true };
  };

  const handleToggleCompareCampus = (campusId) => {
    if (compareCampusIds.includes(campusId)) {
      setCompareCampusIds((prev) => prev.filter((id) => id !== campusId));
      return { ok: true };
    }
    if (compareCampusIds.length >= 3) {
      return { ok: false, message: "Maksimal 3 kampus dapat dipilih untuk perbandingan." };
    }
    setCompareCampusIds((prev) => [...prev, campusId]);
    return { ok: true };
  };

  const handleToggleCompareMajor = (majorId) => {
    if (compareMajorIds.includes(majorId)) {
      setCompareMajorIds((prev) => prev.filter((id) => id !== majorId));
      return { ok: true };
    }
    if (compareMajorIds.length >= 3) {
      return { ok: false, message: "Maksimal 3 jurusan dapat dipilih untuk perbandingan." };
    }
    setCompareMajorIds((prev) => [...prev, majorId]);
    return { ok: true };
  };

  const handleUpdateCompareSlot = (slotIndex, campusId, majorId) => {
    setCompareCampusIds((prev) => {
      const next = [...prev];
      next[slotIndex] = campusId || "";
      return next.filter(Boolean);
    });
    setCompareMajorIds((prev) => {
      const next = [...prev];
      next[slotIndex] = majorId || "";
      return next.filter(Boolean);
    });
  };

  const handleStartVolumeTest = (volume) => {
    setTestQuota((prev) => Math.max(0, prev - 1));
    const entry = {
      id: `TST-2026-${String(testHistory.length + 15).padStart(3, "0")}`,
      date: "08 Des 2026",
      volume: volume.volume,
      title: volume.title,
      resultCode: "IAS (Investigative • Artistic • Social)",
      topMajors: ["Computer Engineering", "International Relations"],
      score: "90% Kecocokan",
    };
    setTestHistory((prev) => [entry, ...prev]);
  };

  const handleOrderQuota = () => {
    setTestQuota((prev) => prev + 3);
    const orderId = `ORD-2026-${String(serviceHistory.length + 120)}`;
    setServiceHistory((prev) => [
      {
        id: orderId,
        serviceName: "Paket Tambahan Kuota Tes Minat (3x)",
        category: "ArahKuliah AI",
        date: "08 Des 2026",
        price: "Rp 49.000",
        status: "Menunggu Pembayaran",
        note: "Penambahan instan +3 kuota tes minat bakat",
      },
      ...prev,
    ]);
  };

  const handleCreateOrder = (service, note) => {
    const orderId = `ORD-2026-${String(serviceHistory.length + 120)}`;
    setServiceHistory((prev) => [
      {
        id: orderId,
        serviceName: service.name,
        category: service.category,
        date: "08 Des 2026",
        price: service.price,
        status: "Menunggu Pembayaran",
        note: note.trim() || "Order melalui Portal Siswa",
      },
      ...prev,
    ]);
    if (service.id === "srv-kuota-tes") {
      setTestQuota((prev) => prev + 3);
    }
    return orderId;
  };

  return (
    <PortalLayout
      activeMenu={activeMenu}
      setActiveMenu={setActiveMenu}
      profile={profile}
      reminderCount={reminders.length}
    >
      {activeMenu === "dashboard" && (
        <DashboardSection
          profile={profile}
          campuses={PORTAL_CAMPUSES}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          testQuota={testQuota}
          onNavigate={setActiveMenu}
        />
      )}

      {activeMenu === "profil" && (
        <ProfileSection profile={profile} onSaveProfile={setProfile} />
      )}

      {activeMenu === "tes" && (
        <AptitudeTestSection
          testQuota={testQuota}
          nextResetDate="22 Des 2026"
          testHistory={testHistory}
          onStartVolumeTest={handleStartVolumeTest}
          onOrderQuota={handleOrderQuota}
        />
      )}

      {activeMenu === "kalender" && (
        <CalendarSection
          campuses={campuses}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          loading={calendarLoading}
          error={calendarError}
        />
      )}

      {activeMenu === "kampus" && (
        <CampusesMajorsSection
          campuses={PORTAL_CAMPUSES}
          majors={PORTAL_MAJORS}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          compareCampusIds={compareCampusIds}
          onToggleCompareCampus={handleToggleCompareCampus}
          compareMajorIds={compareMajorIds}
          onToggleCompareMajor={handleToggleCompareMajor}
        />
      )}

      {activeMenu === "bandingkan" && (
        <ComparisonSection
          campuses={PORTAL_CAMPUSES}
          majors={PORTAL_MAJORS}
          compareCampusIds={compareCampusIds}
          compareMajorIds={compareMajorIds}
          onUpdateCompareSlot={handleUpdateCompareSlot}
        />
      )}

      {activeMenu === "reminder" && (
        <ReminderSection
          campuses={PORTAL_CAMPUSES}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
        />
      )}

      {activeMenu === "order" && (
        <OrderServiceSection
          onCreateOrder={handleCreateOrder}
          onGoToHistory={() => setActiveMenu("riwayat")}
        />
      )}

      {activeMenu === "riwayat" && (
        <ServiceHistorySection
          history={serviceHistory}
          onGoToOrder={() => setActiveMenu("order")}
        />
      )}
    </PortalLayout>
  );
}
