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
import { RIASEC_META } from "../../tes-minat-bakat/data/questions";
import { computeCityLivingCost } from "../../lib/livingCost";
import { useSeo } from "../../lib/seo";

const PORTAL_MENU_STORAGE_KEY = "turkiup.portal.activeMenu";

export default function UserPortal() {
  useSeo({
    title: "Portal Siswa | TurkiUp",
    description: "Portal siswa TurkiUp.",
    noindex: true,
  });
  const [activeMenu, setActiveMenu] = useState(() => {
    const savedMenu = window.localStorage.getItem(PORTAL_MENU_STORAGE_KEY);
    return savedMenu || "dashboard";
  });
  const [profile, setProfile] = useState({});
  const [authUserId, setAuthUserId] = useState(null);
  const [testQuota, setTestQuota] = useState(1);
  const [nextResetDate, setNextResetDate] = useState("-");
  const [testHistory, setTestHistory] = useState([]);
  const [testHistoryLoading, setTestHistoryLoading] = useState(true);
  const [testHistoryError, setTestHistoryError] = useState("");
  const [reminders, setReminders] = useState([]);
  const [remindersLoading, setRemindersLoading] = useState(true);
  const [compareCampusIds, setCompareCampusIds] = useState([]);
  const [compareMajorIds, setCompareMajorIds] = useState([]);
  const [serviceHistory, setServiceHistory] = useState([]);
  const [serviceHistoryLoading, setServiceHistoryLoading] = useState(true);
  const [serviceHistoryError, setServiceHistoryError] = useState("");
  const [campuses, setCampuses] = useState([]);
  const [directoryCampuses, setDirectoryCampuses] = useState([]);
  const [directoryMajors, setDirectoryMajors] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(true);
  const [directoryError, setDirectoryError] = useState("");
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState("");
  const [calendarLoading, setCalendarLoading] = useState(true);
  const [calendarError, setCalendarError] = useState("");

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !active) return;
      setAuthUserId(user.id);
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
    let active = true;
    const formatResetDate = (iso) =>
      iso
        ? new Date(iso).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "-";

    const formatHollandLabel = (code) => {
      if (!code) return "-";
      const names = code
        .split("-")
        .map((c) => RIASEC_META[c.trim()]?.name)
        .filter(Boolean);
      return names.length > 0 ? `${code} (${names.join(" • ")})` : code;
    };

    const loadAptitudeData = async () => {
      if (!supabase) {
        if (active) {
          setTestHistoryLoading(false);
          setTestHistoryError("Database belum tersedia.");
        }
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setTestHistoryLoading(false);
        return;
      }

      const [
        { data: quotaRow, error: quotaError },
        { data: historyRows, error: historyError },
        { data: reminderRows, error: reminderError },
        { data: orderRows, error: orderError },
        { data: quotaOrderRows, error: quotaOrderError },
      ] = await Promise.all([
        supabase
          .from("tmb_user_quotas")
          .select("quota, next_reset_at")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("tmb_test_results")
          .select("id, test_type, holland_code, analysis, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("portal_university_reminders")
          .select("campus_id")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("portal_service_orders")
          .select("order_code, service_name, category, price, status, note, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("tmb_quota_orders")
          .select("id, order_code, quota_amount, amount, status, confirmed_by, expires_at, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;

      if (!reminderError && Array.isArray(reminderRows)) {
        setReminders(reminderRows.map((row) => String(row.campus_id)));
      }
      setRemindersLoading(false);

      if (orderError && quotaOrderError) {
        setServiceHistoryError(`Riwayat layanan tidak dapat dimuat: ${orderError.message}`);
      } else {
        const nowMs = Date.now();
        const expiredOrderIds = (quotaOrderRows || [])
          .filter(
            (row) =>
              row.status === "pending" &&
              row.expires_at &&
              new Date(row.expires_at).getTime() <= nowMs,
          )
          .map((row) => row.id);

        if (expiredOrderIds.length > 0) {
          supabase
            .from("tmb_quota_orders")
            .update({ status: "expired" })
            .in("id", expiredOrderIds)
            .eq("status", "pending")
            .then(() => {});
        }

        const mapQuotaOrderStatus = (row) => {
          if (row.status === "confirmed") {
            return String(row.confirmed_by || "").toLowerCase().includes("whatsapp")
              ? "Lunas (Konfirmasi WA)"
              : "Lunas";
          }
          const isExpiredByTime =
            row.status === "pending" &&
            row.expires_at &&
            new Date(row.expires_at).getTime() <= nowMs;
          if (row.status === "expired" || isExpiredByTime) return "Gagal";
          if (row.status === "cancelled") return "Dibatalkan";
          return "Menunggu Pembayaran";
        };

        const serviceOrders = (orderRows || []).map((row) => ({
          id: row.order_code,
          serviceName: row.service_name,
          category: row.category,
          date: formatResetDate(row.created_at),
          price: row.price,
          status: row.status,
          note: row.note,
          createdAtMs: new Date(row.created_at).getTime() || 0,
        }));

        const seenOrderCodes = new Set(serviceOrders.map((o) => o.id));
        const quotaOrders = (quotaOrderRows || [])
          .filter((row) => !seenOrderCodes.has(row.order_code))
          .map((row) => {
            const mappedStatus = mapQuotaOrderStatus(row);
            return {
              id: row.order_code,
              serviceName: `Order Kuota Tes Minat Bakat (+${row.quota_amount || 3}x)`,
              category: "ArahKuliah AI",
              date: formatResetDate(row.created_at),
              price: `Rp ${Number(row.amount || 49000).toLocaleString("id-ID")}`,
              status: mappedStatus,
              note:
                mappedStatus === "Gagal"
                  ? "Batas waktu pembayaran habis tanpa konfirmasi admin"
                  : row.confirmed_by
                    ? `Dikonfirmasi oleh ${row.confirmed_by}`
                    : "Pembayaran QRIS untuk penambahan kuota tes minat bakat",
              createdAtMs: new Date(row.created_at).getTime() || 0,
            };
          });

        setServiceHistory(
          [...serviceOrders, ...quotaOrders].sort(
            (a, b) => b.createdAtMs - a.createdAtMs,
          ),
        );
      }
      setServiceHistoryLoading(false);

      if (!quotaError) {
        if (!quotaRow) {
          const nextReset = new Date(Date.now() + 14 * 86400000).toISOString();
          const { data: createdQuota } = await supabase
            .from("tmb_user_quotas")
            .insert({ user_id: user.id, quota: 1, next_reset_at: nextReset })
            .select("quota, next_reset_at")
            .single();
          if (active && createdQuota) {
            setTestQuota(createdQuota.quota);
            setNextResetDate(formatResetDate(createdQuota.next_reset_at));
          }
        } else {
          const resetAtMs = new Date(quotaRow.next_reset_at).getTime();
          if (Number.isFinite(resetAtMs) && Date.now() >= resetAtMs) {
            const nextReset = new Date(Date.now() + 14 * 86400000).toISOString();
            const nextQuotaVal = Math.max(1, quotaRow.quota);
            const { data: updatedQuota } = await supabase
              .from("tmb_user_quotas")
              .update({
                quota: nextQuotaVal,
                next_reset_at: nextReset,
                updated_at: new Date().toISOString(),
              })
              .eq("user_id", user.id)
              .select("quota, next_reset_at")
              .single();
            if (active && updatedQuota) {
              setTestQuota(updatedQuota.quota);
              setNextResetDate(formatResetDate(updatedQuota.next_reset_at));
            }
          } else {
            setTestQuota(quotaRow.quota);
            setNextResetDate(formatResetDate(quotaRow.next_reset_at));
          }
        }
      }

      if (historyError) {
        setTestHistoryError(`Riwayat tes tidak dapat dimuat: ${historyError.message}`);
      } else {
        setTestHistory(
          (historyRows || []).map((row) => {
            const topMajors = Array.isArray(row.analysis?.topMajors)
              ? row.analysis.topMajors
              : [];
            const topMatch = topMajors[0]?.matchPercentage;
            return {
              id: row.id,
              shortId: row.id.slice(0, 8).toUpperCase(),
              date: formatResetDate(row.created_at),
              testLabel: row.test_type === "riasec" ? "RIASEC + Refleksi AI" : row.test_type,
              title: "Pemetaan Minat & Kepribadian (RIASEC)",
              resultCode: formatHollandLabel(row.holland_code),
              topMajors: topMajors.map((m) => m.majorName).filter(Boolean),
              score: typeof topMatch === "number" ? `${topMatch}% Kecocokan` : "Selesai",
            };
          })
        );
      }
      setTestHistoryLoading(false);
    };

    loadAptitudeData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.title = "Portal Siswa | TurkiUp";
  }, []);

  useEffect(() => {
    window.localStorage.setItem(PORTAL_MENU_STORAGE_KEY, activeMenu);
  }, [activeMenu]);

  useEffect(() => {
    let active = true;
    const loadServices = async () => {
      if (!supabase) {
        if (active) {
          setServicesLoading(false);
          setServicesError("Database belum tersedia.");
        }
        return;
      }
      const { data, error } = await supabase
        .from("services")
        .select("id, name, price, note, features, status, created_at")
        .eq("status", "Aktif")
        .order("created_at", { ascending: false });
      if (!active) return;
      if (error) {
        setServicesError(`Layanan tidak dapat dimuat: ${error.message}`);
        setServicesLoading(false);
        return;
      }
      setServices((data || []).map((service) => ({
        ...service,
        category: "Layanan TurkiUp",
        desc: service.note || "Layanan pendampingan TurkiUp.",
        estimate: "Hubungi kami",
      })));
      setServicesLoading(false);
    };
    loadServices();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const loadDirectory = async () => {
      if (!supabase) {
        if (active) {
          setDirectoryLoading(false);
          setDirectoryError("Database belum tersedia.");
        }
        return;
      }
      const [
        { data: universities, error: universitiesError },
        { data: programs, error: programsError },
        { data: cityCosts, error: cityCostsError },
      ] = await Promise.all([
        supabase.from("universities").select("id, slug, title, name, city, city_id, type, logo_url, turkey_ranking, world_ranking, status").eq("status", "Aktif").order("title"),
        supabase.from("programs").select("id, university_id, name, faculty, level, language, tuition_semester, currency, status, universities(title, name)").eq("status", "Aktif").order("name"),
        supabase.from("city_living_costs").select("city_id, category, value, cities(name)"),
      ]);
      if (!active) return;
      if (universitiesError || programsError) {
        setDirectoryError(`Data kampus dan jurusan tidak dapat dimuat: ${(universitiesError || programsError).message}`);
        setDirectoryLoading(false);
        return;
      }

      const costsByCityId = {};
      const costsByCityName = {};
      if (!cityCostsError && Array.isArray(cityCosts)) {
        cityCosts.forEach((row) => {
          if (row.city_id) {
            costsByCityId[String(row.city_id)] = costsByCityId[String(row.city_id)] || [];
            costsByCityId[String(row.city_id)].push(row);
          }
          const cityNameKey = String(row.cities?.name || "").trim().toLowerCase();
          if (cityNameKey) {
            costsByCityName[cityNameKey] = costsByCityName[cityNameKey] || [];
            costsByCityName[cityNameKey].push(row);
          }
        });
      }

      const campusRows = (universities || []).map((university) => {
        const cityKey = String(university.city || "").trim().toLowerCase();
        const costRows =
          (university.city_id ? costsByCityId[String(university.city_id)] : null) ||
          costsByCityName[cityKey] ||
          [];
        const livingCost = computeCityLivingCost(costRows);
        return {
          id: String(university.id),
          name: university.title || university.name || "Universitas",
          slug: university.slug,
          city: university.city || "-",
          type: university.type || "-",
          logo: university.logo_url || "",
          turkeyRank: university.turkey_ranking || "Belum tersedia",
          worldRank: university.world_ranking || "Belum tersedia",
          ...livingCost,
        };
      });
      const campusById = Object.fromEntries(campusRows.map((campus) => [String(campus.id), campus]));
      const majorRows = (programs || []).map((program) => ({
        id: String(program.id),
        name: program.name,
        faculty: program.faculty || "-",
        university: program.universities?.title || program.universities?.name || campusById[String(program.university_id)]?.name || "-",
        campusId: String(program.university_id),
        level: program.level || "-",
        language: program.language || "-",
        tuition: `${program.currency || "TRY"} ${Number(program.tuition_semester || 0).toLocaleString("id-ID")} / semester`,
        tuitionNum: Number(program.tuition_semester || 0),
      }));
      setDirectoryCampuses(campusRows);
      setDirectoryMajors(majorRows);
      setDirectoryLoading(false);
    };
    loadDirectory();
    return () => { active = false; };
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

  const handleToggleReminder = async (campusId) => {
    const id = String(campusId);
    if (reminders.includes(id)) {
      setReminders((prev) => prev.filter((item) => item !== id));
      if (supabase && authUserId) {
        await supabase
          .from("portal_university_reminders")
          .delete()
          .eq("user_id", authUserId)
          .eq("campus_id", id);
      }
      return { ok: true };
    }
    if (reminders.length >= 5) {
      return {
        ok: false,
        message: "Batas maksimal 5 universitas untuk reminder sudah tercapai. Hapus salah satu untuk menambah kampus baru.",
      };
    }
    setReminders((prev) => [...prev, id]);
    if (supabase && authUserId) {
      const hasSchedule = campuses.some(
        (sc) => String(sc.universityId) === id || String(sc.id) === id,
      );
      await supabase.from("portal_university_reminders").insert({
        user_id: authUserId,
        campus_id: id,
        had_schedule_on_create: hasSchedule,
      });
    }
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

  const handleStartAptitudeTest = async () => {
    if (testQuota <= 0) return false;
    const nextQuota = Math.max(0, testQuota - 1);
    setTestQuota(nextQuota);
    if (supabase && authUserId) {
      await supabase
        .from("tmb_user_quotas")
        .update({ quota: nextQuota, updated_at: new Date().toISOString() })
        .eq("user_id", authUserId);
    }
    return true;
  };

  const handleOrderQuota = async (paymentInfo = {}) => {
    const quotaAdd = Number(paymentInfo?.quotaAdded) || 3;
    if (paymentInfo?.skipQuotaIncrement && supabase && authUserId) {
      const { data: freshQuota } = await supabase
        .from("tmb_user_quotas")
        .select("quota")
        .eq("user_id", authUserId)
        .maybeSingle();
      if (freshQuota && typeof freshQuota.quota === "number") {
        setTestQuota(freshQuota.quota);
      } else {
        setTestQuota((prev) => prev + quotaAdd);
      }
    } else {
      const nextQuota = testQuota + quotaAdd;
      setTestQuota(nextQuota);
      if (supabase && authUserId) {
        await supabase
          .from("tmb_user_quotas")
          .update({ quota: nextQuota, updated_at: new Date().toISOString() })
          .eq("user_id", authUserId);
      }
    }
    const orderId =
      paymentInfo?.orderCode || `ORD-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const orderPrice = Number(paymentInfo?.price) || 49000;
    const formattedPrice = `Rp ${orderPrice.toLocaleString("id-ID")}`;
    const newOrder = {
      id: orderId,
      serviceName: "Paket Tambahan Kuota Tes Minat (3x)",
      category: "ArahKuliah AI",
      date: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      price: formattedPrice,
      status: paymentInfo?.skipQuotaIncrement ? "Lunas (Konfirmasi WA)" : "Lunas",
      note: paymentInfo?.skipQuotaIncrement
        ? "Dikonfirmasi Admin Keuangan via WhatsApp (+3 kuota)"
        : "Penambahan instan +3 kuota tes minat bakat",
    };
    setServiceHistory((prev) => [newOrder, ...prev]);
    if (supabase && authUserId) {
      await supabase.from("portal_service_orders").insert({
        order_code: newOrder.id,
        user_id: authUserId,
        service_id: "tmb-kuota-3x",
        service_name: newOrder.serviceName,
        category: newOrder.category,
        price: newOrder.price,
        status: newOrder.status,
        note: newOrder.note,
      });
    }
  };

  const handleCreateOrder = (service, note) => {
    const orderId = `ORD-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const newOrder = {
      id: orderId,
      serviceName: service.name,
      category: service.category,
      date: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      price: service.price,
      status: "Menunggu Pembayaran",
      note: note.trim() || "Order melalui Portal Siswa",
    };
    setServiceHistory((prev) => [newOrder, ...prev]);
    if (supabase && authUserId) {
      supabase.from("portal_service_orders").insert({
        order_code: newOrder.id,
        user_id: authUserId,
        service_id: service.id ? String(service.id) : null,
        service_name: newOrder.serviceName,
        category: newOrder.category,
        price: newOrder.price,
        status: newOrder.status,
        note: newOrder.note,
      });
    }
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
          campuses={campuses}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          testQuota={testQuota}
          onNavigate={setActiveMenu}
          loading={calendarLoading}
          error={calendarError}
        />
      )}

      {activeMenu === "profil" && (
        <ProfileSection profile={profile} onSaveProfile={setProfile} />
      )}

      {activeMenu === "tes" && (
        <AptitudeTestSection
          testQuota={testQuota}
          nextResetDate={nextResetDate}
          testHistory={testHistory}
          loading={testHistoryLoading}
          error={testHistoryError}
          onStartTest={handleStartAptitudeTest}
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
          campuses={directoryCampuses}
          majors={directoryMajors}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          compareCampusIds={compareCampusIds}
          onToggleCompareCampus={handleToggleCompareCampus}
          compareMajorIds={compareMajorIds}
          onToggleCompareMajor={handleToggleCompareMajor}
          loading={directoryLoading}
          error={directoryError}
        />
      )}

      {activeMenu === "bandingkan" && (
        <ComparisonSection
          campuses={directoryCampuses}
          majors={directoryMajors}
          compareCampusIds={compareCampusIds}
          compareMajorIds={compareMajorIds}
          onUpdateCompareSlot={handleUpdateCompareSlot}
        />
      )}

      {activeMenu === "reminder" && (
        <ReminderSection
          campuses={directoryCampuses.map((uni) => {
            const schedule = campuses.find(
              (sc) => String(sc.universityId) === String(uni.id),
            );
            return {
              ...uni,
              closeDate: schedule?.closeDate || "",
              status: schedule?.status || "Jadwal belum tersedia",
            };
          })}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
          loading={directoryLoading || remindersLoading}
          error={directoryError}
        />
      )}

      {activeMenu === "order" && (
        <OrderServiceSection
          services={services}
          loading={servicesLoading}
          error={servicesError}
          onCreateOrder={handleCreateOrder}
          onGoToHistory={() => setActiveMenu("riwayat")}
        />
      )}

      {activeMenu === "riwayat" && (
        <ServiceHistorySection
          history={serviceHistory}
          loading={serviceHistoryLoading}
          error={serviceHistoryError}
          onGoToOrder={() => setActiveMenu("order")}
        />
      )}
    </PortalLayout>
  );
}
