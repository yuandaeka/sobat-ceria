import { supabase } from './supabase';
import { Course, ScreeningResult } from '../types';

// ============ COURSES (Katalog Kelas) ============

export interface AdminCourseData {
  id: string;
  title: string;
  category: string;
  ageRange: string;
  price: number;
  seats: number;
  image: string;
  description: string;
  facilitator: string;
  isActive: boolean;
  createdAt: string;
}

export interface CoursePayload {
  title: string;
  category: string;
  ageRange: string;
  price: number;
  seats: number;
  image?: string;
  description?: string;
  facilitator?: string;
  isActive?: boolean;
}

export async function fetchCourses(): Promise<Course[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) throw error;

  return (data || []).map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    ageRange: c.age_range,
    price: c.price,
    seats: c.seats,
    image: c.image || '',
    description: c.description || '',
    facilitator: c.facilitator || undefined,
  }));
}

export async function fetchAllCoursesAdmin(): Promise<AdminCourseData[]> {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return (data || []).map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    ageRange: c.age_range,
    price: c.price,
    seats: c.seats,
    image: c.image || '',
    description: c.description || '',
    facilitator: c.facilitator || '',
    isActive: c.is_active,
    createdAt: c.created_at,
  }));
}

export async function createCourse(payload: CoursePayload): Promise<AdminCourseData> {
  const { data, error } = await supabase
    .from('courses')
    .insert({
      title: payload.title.trim(),
      category: payload.category.trim(),
      age_range: payload.ageRange.trim(),
      price: Number(payload.price) || 0,
      seats: Number(payload.seats) || 10,
      image: payload.image?.trim() || null,
      description: payload.description?.trim() || '',
      facilitator: payload.facilitator?.trim() || 'Tim Fasilitator Sobat Ceria',
      is_active: payload.isActive ?? true,
    })
    .select()
    .single();

  if (error) throw error;

  return {
    id: data.id,
    title: data.title,
    category: data.category,
    ageRange: data.age_range,
    price: data.price,
    seats: data.seats,
    image: data.image || '',
    description: data.description || '',
    facilitator: data.facilitator || '',
    isActive: data.is_active,
    createdAt: data.created_at,
  };
}

export async function updateCourse(id: string, payload: Partial<CoursePayload>): Promise<void> {
  const patch: {
    title?: string;
    category?: string;
    age_range?: string;
    price?: number;
    seats?: number;
    image?: string | null;
    description?: string | null;
    facilitator?: string | null;
    is_active?: boolean;
  } = {};
  if (payload.title !== undefined) patch.title = payload.title.trim();
  if (payload.category !== undefined) patch.category = payload.category.trim();
  if (payload.ageRange !== undefined) patch.age_range = payload.ageRange.trim();
  if (payload.price !== undefined) patch.price = Number(payload.price) || 0;
  if (payload.seats !== undefined) patch.seats = Number(payload.seats) || 10;
  if (payload.image !== undefined) patch.image = payload.image.trim() || null;
  if (payload.description !== undefined) patch.description = payload.description.trim();
  if (payload.facilitator !== undefined) patch.facilitator = payload.facilitator.trim();
  if (payload.isActive !== undefined) patch.is_active = payload.isActive;

  const { error } = await supabase.from('courses').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteCourse(id: string): Promise<void> {
  const { error } = await supabase.from('courses').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadCourseImage(file: Blob, originalFileName = 'course.jpg'): Promise<string> {
  const ext = (originalFileName.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `classes/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('course-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: (file as any).type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
    });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage.from('course-images').getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Gagal mendapatkan URL publik foto kelas.');
  }
  return data.publicUrl;
}

// ============ SCREENING RESULTS ============

export interface AdminScreeningData {
  id: string;
  childId: string | null;
  childName: string;
  category: string;
  status: string;
  scoreDate: string;
  psychologistNotes: string;
  filledBy: string;
  reviewStatus: 'pending' | 'verified' | 'rejected';
  scorePct: number;
}

export async function fetchScreeningResults(childId?: string): Promise<ScreeningResult[]> {
  let query = supabase.from('screening_results').select('*').order('score_date', { ascending: false });
  if (childId) query = query.eq('child_id', childId);

  const { data, error } = await query;
  if (error) throw error;

  return (data || []).map((r) => ({
    id: r.id,
    childName: r.child_name || '',
    category: r.category,
    status: r.status as ScreeningResult['status'],
    scoreDate: new Date(r.score_date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    psychologistNotes: r.psychologist_notes || '',
  }));
}

export async function fetchAllScreeningsAdmin(): Promise<AdminScreeningData[]> {
  const { data, error } = await supabase
    .from('screening_results')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((r) => ({
    id: r.id,
    childId: r.child_id,
    childName: r.child_name || 'Ananda',
    category: r.category,
    status: r.status,
    scoreDate: new Date(r.score_date).toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    psychologistNotes: r.psychologist_notes || '',
    filledBy: r.filled_by || 'Tim Psikolog Sobat Ceria',
    reviewStatus: (r.review_status as 'pending' | 'verified' | 'rejected') || 'pending',
    scorePct: r.score_pct ?? 85,
  }));
}

export async function createScreeningResult(payload: {
  childId?: string | null;
  childName: string;
  category: string;
  status: string;
  psychologistNotes: string;
  filledBy?: string;
  reviewStatus?: 'pending' | 'verified' | 'rejected';
  scorePct?: number;
}) {
  const { error } = await supabase.from('screening_results').insert({
    child_id: payload.childId || null,
    child_name: payload.childName.trim(),
    category: payload.category.trim(),
    status: payload.status.trim(),
    psychologist_notes: payload.psychologistNotes.trim(),
    filled_by: payload.filledBy?.trim() || 'Tim Psikolog Sobat Ceria',
    review_status: payload.reviewStatus || 'pending',
    score_pct: payload.scorePct ?? 85,
  });
  if (error) throw error;
}

export async function updateScreeningReviewStatus(
  id: string,
  reviewStatus: 'pending' | 'verified' | 'rejected',
  psychologistNotes?: string
) {
  const patch: { review_status: string; psychologist_notes?: string } = { review_status: reviewStatus };
  if (psychologistNotes !== undefined) patch.psychologist_notes = psychologistNotes;
  const { error } = await supabase.from('screening_results').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteScreeningResult(id: string) {
  const { error } = await supabase.from('screening_results').delete().eq('id', id);
  if (error) throw error;
}

// ============ WORKSHEETS ============

export interface WorksheetData {
  id: string;
  title: string;
  age_group: string;
  category: string;
  pages: number;
  file_url: string | null;
  is_active?: boolean;
}

export async function fetchWorksheets(): Promise<WorksheetData[]> {
  const { data, error } = await supabase
    .from('worksheets')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function fetchAllWorksheetsAdmin(): Promise<WorksheetData[]> {
  const { data, error } = await supabase
    .from('worksheets')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createWorksheet(payload: {
  title: string;
  age_group: string;
  category: string;
  pages: number;
  file_url?: string | null;
  is_active?: boolean;
}) {
  const { error } = await supabase.from('worksheets').insert({
    title: payload.title.trim(),
    age_group: payload.age_group.trim(),
    category: payload.category.trim(),
    pages: Number(payload.pages) || 1,
    file_url: payload.file_url?.trim() || null,
    is_active: payload.is_active ?? true,
  });
  if (error) throw error;
}

export async function updateWorksheet(
  id: string,
  payload: Partial<{
    title: string;
    age_group: string;
    category: string;
    pages: number;
    file_url: string | null;
    is_active: boolean;
  }>
) {
  const patch: {
    title?: string;
    age_group?: string;
    category?: string;
    pages?: number;
    file_url?: string | null;
    is_active?: boolean;
  } = {};
  if (payload.title !== undefined) patch.title = payload.title.trim();
  if (payload.age_group !== undefined) patch.age_group = payload.age_group.trim();
  if (payload.category !== undefined) patch.category = payload.category.trim();
  if (payload.pages !== undefined) patch.pages = Number(payload.pages) || 1;
  if (payload.file_url !== undefined) patch.file_url = payload.file_url ? payload.file_url.trim() : null;
  if (payload.is_active !== undefined) patch.is_active = payload.is_active;

  const { error } = await supabase.from('worksheets').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteWorksheet(id: string) {
  const { error } = await supabase.from('worksheets').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadWorksheetFile(file: Blob, originalFileName = 'worksheet.pdf'): Promise<string> {
  const ext = (originalFileName.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `files/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('worksheets')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: (file as any).type || (ext === 'pdf' ? 'application/pdf' : `image/${ext}`),
    });

  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from('worksheets').getPublicUrl(filePath);
  if (!data?.publicUrl) throw new Error('Gagal mendapatkan URL publik file worksheet.');
  return data.publicUrl;
}

// ============ VOUCHERS ============

export interface VoucherData {
  id: string;
  code: string;
  discount_amount: number;
  description: string | null;
  is_active?: boolean;
}

export async function fetchVouchers(): Promise<VoucherData[]> {
  const { data, error } = await supabase
    .from('vouchers')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchAllVouchersAdmin(): Promise<VoucherData[]> {
  const { data, error } = await supabase
    .from('vouchers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createVoucher(payload: {
  code: string;
  discount_amount: number;
  description?: string;
  is_active?: boolean;
}) {
  const { error } = await supabase.from('vouchers').insert({
    code: payload.code.trim().toUpperCase(),
    discount_amount: Number(payload.discount_amount) || 0,
    description: payload.description?.trim() || '',
    is_active: payload.is_active ?? true,
  });
  if (error) throw error;
}

export async function updateVoucher(
  id: string,
  payload: Partial<{
    code: string;
    discount_amount: number;
    description: string;
    is_active: boolean;
  }>
) {
  const patch: {
    code?: string;
    discount_amount?: number;
    description?: string;
    is_active?: boolean;
  } = {};
  if (payload.code !== undefined) patch.code = payload.code.trim().toUpperCase();
  if (payload.discount_amount !== undefined) patch.discount_amount = Number(payload.discount_amount) || 0;
  if (payload.description !== undefined) patch.description = payload.description.trim();
  if (payload.is_active !== undefined) patch.is_active = payload.is_active;

  const { error } = await supabase.from('vouchers').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteVoucher(id: string) {
  const { error } = await supabase.from('vouchers').delete().eq('id', id);
  if (error) throw error;
}

// ============ ORDERS ============

export interface OrderData {
  id: string;
  profile_id?: string | null;
  course_id: string | null;
  child_name: string | null;
  whatsapp: string | null;
  voucher_code: string | null;
  discount: number;
  total_amount: number;
  status: string;
  payment_method?: string | null;
  payment_proof_url?: string | null;
  created_at: string;
  courses?: { title: string | null; category: string | null; image: string | null } | null;
}

export async function fetchOrders(): Promise<OrderData[]> {
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return [];

  const { data, error } = await supabase
    .from('orders')
    .select('*, courses(title, category, image)')
    .eq('profile_id', authData.user.id)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []) as OrderData[];
}

export async function fetchAllOrdersAdmin(): Promise<OrderData[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*, courses(title, category, image)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []) as OrderData[];
}

export async function updateOrderStatus(id: string, status: string) {
  const { error } = await supabase.from('orders').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function uploadPaymentProof(file: Blob, originalFileName = 'bukti-bayar.jpg'): Promise<string> {
  const ext = (originalFileName.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `proofs/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: (file as any).type || (ext === 'pdf' ? 'application/pdf' : `image/${ext === 'jpg' ? 'jpeg' : ext}`),
    });

  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);
  if (!data?.publicUrl) throw new Error('Gagal mendapatkan URL publik bukti pembayaran.');
  return data.publicUrl;
}

export async function createOrder(input: {
  courseId: string;
  childName: string;
  whatsapp: string;
  voucherCode: string | null;
  discount: number;
  totalAmount: number;
  status?: string;
  paymentMethod?: string;
  paymentProofUrl?: string | null;
}) {
  const { data: authData } = await supabase.auth.getUser();
  const { error } = await supabase.from('orders').insert({
    profile_id: authData.user?.id || null,
    course_id: input.courseId,
    child_name: input.childName,
    whatsapp: input.whatsapp,
    voucher_code: input.voucherCode,
    discount: input.discount,
    total_amount: input.totalAmount,
    status: input.status || 'pending',
    payment_method: input.paymentMethod || 'Transfer / QRIS',
    payment_proof_url: input.paymentProofUrl || null,
  });
  if (error) throw error;
}

// ============ CONSULTATIONS (Konsultasi Psikolog) ============

export interface ConsultationData {
  id: string;
  profile_id: string | null;
  parent_name: string;
  child_name: string;
  specialist_name: string;
  specialist_role: string;
  topic: string;
  preferred_date: string;
  whatsapp: string | null;
  status: string;
  created_at: string;
}

export async function fetchConsultations(profileId?: string): Promise<ConsultationData[]> {
  let query = supabase.from('consultations').select('*').order('created_at', { ascending: false });
  if (profileId) query = query.eq('profile_id', profileId);

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as ConsultationData[];
}

export async function createConsultation(payload: {
  profileId?: string | null;
  parentName: string;
  childName: string;
  specialistName: string;
  specialistRole: string;
  topic: string;
  preferredDate: string;
  whatsapp?: string;
}) {
  const { error } = await supabase.from('consultations').insert({
    profile_id: payload.profileId || null,
    parent_name: payload.parentName.trim(),
    child_name: payload.childName.trim(),
    specialist_name: payload.specialistName.trim(),
    specialist_role: payload.specialistRole.trim(),
    topic: payload.topic.trim(),
    preferred_date: payload.preferredDate.trim(),
    whatsapp: payload.whatsapp?.trim() || null,
    status: 'scheduled',
  });
  if (error) throw error;
}

export async function updateConsultationStatus(id: string, status: string) {
  const { error } = await supabase.from('consultations').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteConsultation(id: string) {
  const { error } = await supabase.from('consultations').delete().eq('id', id);
  if (error) throw error;
}

// ============ TEACHER: SCHEDULES, ATTENDANCE & STUDENTS ============

export interface TeachingScheduleData {
  id: string;
  teacher_id: string | null;
  teacher_name: string;
  course_id: string | null;
  course_title: string;
  session_date: string;
  time_slot: string;
  room: string;
  student_count: number;
  status: string;
  created_at: string;
}

export async function fetchTeachingSchedules(teacherId?: string): Promise<TeachingScheduleData[]> {
  let query = supabase
    .from('teaching_schedules')
    .select('*')
    .order('created_at', { ascending: false });

  if (teacherId) {
    query = query.or(`teacher_id.eq.${teacherId},teacher_id.is.null`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as TeachingScheduleData[];
}

export async function createTeachingSchedule(payload: {
  teacherId?: string | null;
  teacherName: string;
  courseId?: string | null;
  courseTitle: string;
  sessionDate: string;
  timeSlot: string;
  room: string;
  studentCount?: number;
  status?: string;
}) {
  const { error } = await supabase.from('teaching_schedules').insert({
    teacher_id: payload.teacherId || null,
    teacher_name: payload.teacherName.trim(),
    course_id: payload.courseId || null,
    course_title: payload.courseTitle.trim(),
    session_date: payload.sessionDate.trim(),
    time_slot: payload.timeSlot.trim() || '09.00 - 10.30',
    room: payload.room.trim() || 'Lab Tumbuh Kembang FKIP UMS Lt. 2',
    student_count: Number(payload.studentCount) || 0,
    status: payload.status || 'Terjadwal',
  });
  if (error) throw error;
}

export async function updateTeachingScheduleStatus(id: string, status: string) {
  const { error } = await supabase.from('teaching_schedules').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteTeachingSchedule(id: string) {
  const { error } = await supabase.from('teaching_schedules').delete().eq('id', id);
  if (error) throw error;
}

export interface StudentAttendanceData {
  id: string;
  teacher_id: string | null;
  teacher_name: string;
  course_title: string;
  session_date: string;
  student_name: string;
  status: 'Hadir' | 'Izin' | 'Sakit' | string;
  notes: string | null;
  created_at: string;
}

export async function fetchAttendance(courseTitle?: string, sessionDate?: string): Promise<StudentAttendanceData[]> {
  let query = supabase
    .from('student_attendance')
    .select('*')
    .order('created_at', { ascending: false });

  if (courseTitle) query = query.eq('course_title', courseTitle);
  if (sessionDate) query = query.eq('session_date', sessionDate);

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as StudentAttendanceData[];
}

export async function saveAttendanceBatch(payload: {
  teacherId?: string | null;
  teacherName: string;
  courseTitle: string;
  sessionDate: string;
  records: { studentName: string; status: string; notes?: string }[];
}) {
  const rows = payload.records.map((r) => ({
    teacher_id: payload.teacherId || null,
    teacher_name: payload.teacherName.trim(),
    course_title: payload.courseTitle.trim(),
    session_date: payload.sessionDate.trim(),
    student_name: r.studentName.trim(),
    status: r.status,
    notes: r.notes?.trim() || '',
  }));

  const { error } = await supabase
    .from('student_attendance')
    .upsert(rows, { onConflict: 'course_title,session_date,student_name' });
  if (error) throw error;
}

export interface StudentCandidate {
  id: string | null;
  name: string;
  age?: number;
  courseTitle?: string;
}

export async function fetchAllStudents(): Promise<StudentCandidate[]> {
  const map = new Map<string, StudentCandidate>();

  const [childrenRes, ordersRes] = await Promise.all([
    supabase.from('children').select('id, name, age').order('created_at', { ascending: false }),
    supabase.from('orders').select('child_name, courses(title)').order('created_at', { ascending: false }),
  ]);

  if (!childrenRes.error && childrenRes.data) {
    for (const c of childrenRes.data) {
      const key = (c.name || '').trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, { id: c.id, name: c.name.trim(), age: c.age });
      }
    }
  }

  if (!ordersRes.error && ordersRes.data) {
    for (const o of ordersRes.data as any[]) {
      const rawName = (o.child_name || '').trim();
      const key = rawName.toLowerCase();
      if (key) {
        const existing = map.get(key);
        const courseTitle = o.courses?.title || existing?.courseTitle;
        if (existing) {
          existing.courseTitle = courseTitle;
        } else {
          map.set(key, { id: null, name: rawName, courseTitle });
        }
      }
    }
  }

  return Array.from(map.values());
}

// ============ VOLUNTEER: SCHEDULES, ATTENDANCE & DOCUMENTATION ============

export interface VolunteerScheduleData {
  id: string;
  volunteer_id: string | null;
  volunteer_name: string;
  task_title: string;
  course_title: string;
  session_date: string;
  time_slot: string;
  location: string;
  duration_hours: number;
  status: string;
  created_at: string;
}

export async function fetchVolunteerSchedules(volunteerId?: string): Promise<VolunteerScheduleData[]> {
  let query = supabase
    .from('volunteer_schedules')
    .select('*')
    .order('created_at', { ascending: false });

  if (volunteerId) {
    query = query.or(`volunteer_id.eq.${volunteerId},volunteer_id.is.null`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as VolunteerScheduleData[];
}

export async function createVolunteerSchedule(payload: {
  volunteerId?: string | null;
  volunteerName: string;
  taskTitle: string;
  courseTitle: string;
  sessionDate: string;
  timeSlot: string;
  location: string;
  durationHours?: number;
  status?: string;
}) {
  const { error } = await supabase.from('volunteer_schedules').insert({
    volunteer_id: payload.volunteerId || null,
    volunteer_name: payload.volunteerName.trim(),
    task_title: payload.taskTitle.trim(),
    course_title: payload.courseTitle.trim(),
    session_date: payload.sessionDate.trim(),
    time_slot: payload.timeSlot.trim() || '09.00 - 10.30',
    location: payload.location.trim() || 'Lab Tumbuh Kembang FKIP UMS Lt. 2',
    duration_hours: Number(payload.durationHours) || 2,
    status: payload.status || 'Terjadwal',
  });
  if (error) throw error;
}

export async function updateVolunteerScheduleStatus(id: string, status: string) {
  const { error } = await supabase.from('volunteer_schedules').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteVolunteerSchedule(id: string) {
  const { error } = await supabase.from('volunteer_schedules').delete().eq('id', id);
  if (error) throw error;
}

export interface VolunteerAttendanceData {
  id: string;
  volunteer_id: string | null;
  volunteer_name: string;
  schedule_id: string | null;
  task_title: string;
  check_in_date: string;
  time_slot: string;
  hours: number;
  points_earned: number;
  status: string;
  created_at: string;
}

export async function fetchVolunteerAttendance(volunteerId?: string): Promise<VolunteerAttendanceData[]> {
  let query = supabase
    .from('volunteer_attendance')
    .select('*')
    .order('created_at', { ascending: false });

  if (volunteerId) {
    query = query.eq('volunteer_id', volunteerId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as VolunteerAttendanceData[];
}

export async function createVolunteerCheckIn(payload: {
  volunteerId?: string | null;
  volunteerName: string;
  scheduleId?: string | null;
  taskTitle: string;
  checkInDate: string;
  timeSlot: string;
  hours?: number;
  pointsEarned?: number;
}) {
  const { error } = await supabase.from('volunteer_attendance').insert({
    volunteer_id: payload.volunteerId || null,
    volunteer_name: payload.volunteerName.trim(),
    schedule_id: payload.scheduleId || null,
    task_title: payload.taskTitle.trim(),
    check_in_date: payload.checkInDate.trim(),
    time_slot: payload.timeSlot.trim(),
    hours: Number(payload.hours) || 2,
    points_earned: Number(payload.pointsEarned) || 20,
    status: 'Hadir',
  });
  if (error) throw error;
}

export interface VolunteerDocData {
  id: string;
  volunteer_id: string | null;
  volunteer_name: string;
  title: string;
  course_title: string;
  activity_date: string;
  caption: string | null;
  media_url: string | null;
  created_at: string;
}

export async function fetchVolunteerDocs(volunteerId?: string): Promise<VolunteerDocData[]> {
  let query = supabase
    .from('volunteer_docs')
    .select('*')
    .order('created_at', { ascending: false });

  if (volunteerId) {
    query = query.or(`volunteer_id.eq.${volunteerId},volunteer_id.is.null`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as VolunteerDocData[];
}

export async function createVolunteerDoc(payload: {
  volunteerId?: string | null;
  volunteerName: string;
  title: string;
  courseTitle: string;
  activityDate: string;
  caption?: string;
  mediaUrl?: string | null;
}) {
  const { error } = await supabase.from('volunteer_docs').insert({
    volunteer_id: payload.volunteerId || null,
    volunteer_name: payload.volunteerName.trim(),
    title: payload.title.trim(),
    course_title: payload.courseTitle.trim(),
    activity_date: payload.activityDate.trim(),
    caption: payload.caption?.trim() || '',
    media_url: payload.mediaUrl?.trim() || null,
  });
  if (error) throw error;
}

export async function deleteVolunteerDoc(id: string) {
  const { error } = await supabase.from('volunteer_docs').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadVolunteerMedia(file: Blob, originalFileName = 'doc.jpg'): Promise<string> {
  const ext = (originalFileName.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `gallery/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('volunteer-docs')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: (file as any).type || `image/${ext === 'jpg' ? 'jpeg' : ext}`,
    });

  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from('volunteer-docs').getPublicUrl(filePath);
  if (!data?.publicUrl) throw new Error('Gagal mendapatkan URL publik media dokumentasi.');
  return data.publicUrl;
}

// ============ PARTNER: LEADS & KOMISI ============

export interface PartnerLeadData {
  id: string;
  partner_id: string | null;
  partner_name: string;
  lead_name: string;
  contact: string;
  program: string;
  status: string;
  estimated_value: number;
  commission_rate: number;
  commission_status: string;
  notes: string | null;
  created_at: string;
}

export async function fetchPartnerLeads(partnerId?: string): Promise<PartnerLeadData[]> {
  let query = supabase.from('partner_leads').select('*').order('created_at', { ascending: false });
  if (partnerId) {
    query = query.or(`partner_id.eq.${partnerId},partner_id.is.null`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data || []) as PartnerLeadData[];
}

export async function createPartnerLead(payload: {
  partnerId?: string | null;
  partnerName: string;
  leadName: string;
  contact: string;
  program: string;
  status?: string;
  estimatedValue: number;
  commissionRate?: number;
  notes?: string;
}) {
  const { error } = await supabase.from('partner_leads').insert({
    partner_id: payload.partnerId || null,
    partner_name: payload.partnerName.trim(),
    lead_name: payload.leadName.trim(),
    contact: payload.contact.trim(),
    program: payload.program.trim(),
    status: payload.status || 'Baru',
    estimated_value: Number(payload.estimatedValue) || 0,
    commission_rate: Number(payload.commissionRate) || 15,
    commission_status: 'Diproses',
    notes: payload.notes?.trim() || '',
  });
  if (error) throw error;
}

export async function updatePartnerLead(
  id: string,
  payload: Partial<{ status: string; commission_status: string; estimated_value: number; notes: string }>
) {
  const patch: { status?: string; commission_status?: string; estimated_value?: number; notes?: string } = {};
  if (payload.status !== undefined) patch.status = payload.status;
  if (payload.commission_status !== undefined) patch.commission_status = payload.commission_status;
  if (payload.estimated_value !== undefined) patch.estimated_value = Number(payload.estimated_value) || 0;
  if (payload.notes !== undefined) patch.notes = payload.notes;
  const { error } = await supabase.from('partner_leads').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deletePartnerLead(id: string) {
  const { error } = await supabase.from('partner_leads').delete().eq('id', id);
  if (error) throw error;
}

// ============ COLLABORATION: PROJECTS, AGENDAS, MOUS, TEAM ============

export interface CollabProjectData {
  id: string;
  owner_id: string | null;
  owner_name: string;
  title: string;
  partner_institution: string;
  progress: number;
  status: string;
  notes: string | null;
  created_at: string;
}

export async function fetchCollabProjects(): Promise<CollabProjectData[]> {
  const { data, error } = await supabase.from('collab_projects').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as CollabProjectData[];
}

export async function createCollabProject(payload: {
  ownerId?: string | null;
  ownerName: string;
  title: string;
  partnerInstitution: string;
  progress?: number;
  status?: string;
  notes?: string;
}) {
  const { error } = await supabase.from('collab_projects').insert({
    owner_id: payload.ownerId || null,
    owner_name: payload.ownerName.trim(),
    title: payload.title.trim(),
    partner_institution: payload.partnerInstitution.trim(),
    progress: Math.min(100, Math.max(0, Number(payload.progress) || 10)),
    status: payload.status || 'Perencanaan',
    notes: payload.notes?.trim() || '',
  });
  if (error) throw error;
}

export async function updateCollabProject(
  id: string,
  payload: Partial<{ progress: number; status: string; notes: string }>
) {
  const patch: { progress?: number; status?: string; notes?: string } = {};
  if (payload.progress !== undefined) patch.progress = Math.min(100, Math.max(0, Number(payload.progress) || 0));
  if (payload.status !== undefined) patch.status = payload.status;
  if (payload.notes !== undefined) patch.notes = payload.notes;
  const { error } = await supabase.from('collab_projects').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteCollabProject(id: string) {
  const { error } = await supabase.from('collab_projects').delete().eq('id', id);
  if (error) throw error;
}

export interface CollabAgendaData {
  id: string;
  owner_id: string | null;
  owner_name: string;
  title: string;
  agenda_date: string;
  time_slot: string;
  location: string;
  status: string;
  created_at: string;
}

export async function fetchCollabAgendas(): Promise<CollabAgendaData[]> {
  const { data, error } = await supabase.from('collab_agendas').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as CollabAgendaData[];
}

export async function createCollabAgenda(payload: {
  ownerId?: string | null;
  ownerName: string;
  title: string;
  agendaDate: string;
  timeSlot: string;
  location: string;
  status?: string;
}) {
  const { error } = await supabase.from('collab_agendas').insert({
    owner_id: payload.ownerId || null,
    owner_name: payload.ownerName.trim(),
    title: payload.title.trim(),
    agenda_date: payload.agendaDate.trim(),
    time_slot: payload.timeSlot.trim() || '10.00 - 11.30',
    location: payload.location.trim() || 'Online (Zoom)',
    status: payload.status || 'Terjadwal',
  });
  if (error) throw error;
}

export async function updateCollabAgendaStatus(id: string, status: string) {
  const { error } = await supabase.from('collab_agendas').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteCollabAgenda(id: string) {
  const { error } = await supabase.from('collab_agendas').delete().eq('id', id);
  if (error) throw error;
}

export interface CollabMouData {
  id: string;
  owner_id: string | null;
  owner_name: string;
  title: string;
  party_name: string;
  signed_date: string;
  status: string;
  file_url: string | null;
  created_at: string;
}

export async function fetchCollabMous(): Promise<CollabMouData[]> {
  const { data, error } = await supabase.from('collab_mous').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as CollabMouData[];
}

export async function createCollabMou(payload: {
  ownerId?: string | null;
  ownerName: string;
  title: string;
  partyName: string;
  signedDate: string;
  status?: string;
  fileUrl?: string | null;
}) {
  const { error } = await supabase.from('collab_mous').insert({
    owner_id: payload.ownerId || null,
    owner_name: payload.ownerName.trim(),
    title: payload.title.trim(),
    party_name: payload.partyName.trim(),
    signed_date: payload.signedDate.trim(),
    status: payload.status || 'Menunggu TTD',
    file_url: payload.fileUrl?.trim() || null,
  });
  if (error) throw error;
}

export async function updateCollabMouStatus(id: string, status: string) {
  const { error } = await supabase.from('collab_mous').update({ status }).eq('id', id);
  if (error) throw error;
}

export async function deleteCollabMou(id: string) {
  const { error } = await supabase.from('collab_mous').delete().eq('id', id);
  if (error) throw error;
}

export interface CollabTeamMemberData {
  id: string;
  owner_id: string | null;
  name: string;
  role_title: string;
  division: string;
  contact: string | null;
  created_at: string;
}

export async function fetchCollabTeam(): Promise<CollabTeamMemberData[]> {
  const { data, error } = await supabase.from('collab_team_members').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as CollabTeamMemberData[];
}

export async function createCollabTeamMember(payload: {
  ownerId?: string | null;
  name: string;
  roleTitle: string;
  division: string;
  contact?: string;
}) {
  const { error } = await supabase.from('collab_team_members').insert({
    owner_id: payload.ownerId || null,
    name: payload.name.trim(),
    role_title: payload.roleTitle.trim() || 'Anggota Tim',
    division: payload.division.trim() || 'Program',
    contact: payload.contact?.trim() || '',
  });
  if (error) throw error;
}

export async function deleteCollabTeamMember(id: string) {
  const { error } = await supabase.from('collab_team_members').delete().eq('id', id);
  if (error) throw error;
}

// ============ SHARED DOCUMENTS (Partner Docs, Branding & Collab Docs) ============

export interface SharedDocumentData {
  id: string;
  owner_id: string | null;
  owner_name: string;
  scope: 'partner_doc' | 'partner_branding' | 'collab_doc' | string;
  title: string;
  category: string;
  file_type: string;
  file_size: string;
  file_url: string | null;
  created_at: string;
}

export async function fetchSharedDocuments(scope: 'partner_doc' | 'partner_branding' | 'collab_doc'): Promise<SharedDocumentData[]> {
  const { data, error } = await supabase
    .from('shared_documents')
    .select('*')
    .eq('scope', scope)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []) as SharedDocumentData[];
}

export async function createSharedDocument(payload: {
  ownerId?: string | null;
  ownerName: string;
  scope: 'partner_doc' | 'partner_branding' | 'collab_doc';
  title: string;
  category: string;
  fileType: string;
  fileSize?: string;
  fileUrl?: string | null;
}) {
  const { error } = await supabase.from('shared_documents').insert({
    owner_id: payload.ownerId || null,
    owner_name: payload.ownerName.trim(),
    scope: payload.scope,
    title: payload.title.trim(),
    category: payload.category.trim() || 'Dokumen',
    file_type: payload.fileType.trim().toUpperCase() || 'PDF',
    file_size: payload.fileSize?.trim() || '-',
    file_url: payload.fileUrl?.trim() || null,
  });
  if (error) throw error;
}

export async function deleteSharedDocument(id: string) {
  const { error } = await supabase.from('shared_documents').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadSharedDocumentFile(file: Blob, originalFileName = 'document.pdf', folder = 'docs'): Promise<string> {
  const ext = (originalFileName.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const filePath = `${folder}/${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('shared-docs')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
      contentType: (file as any).type || 'application/octet-stream',
    });

  if (uploadError) throw uploadError;
  const { data } = supabase.storage.from('shared-docs').getPublicUrl(filePath);
  if (!data?.publicUrl) throw new Error('Gagal mendapatkan URL publik dokumen.');
  return data.publicUrl;
}
