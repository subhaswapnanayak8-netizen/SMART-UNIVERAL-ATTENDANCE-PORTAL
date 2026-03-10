
-- Drop all existing restrictive policies and recreate as permissive

-- attendance
DROP POLICY IF EXISTS "HODs can view attendance" ON public.attendance;
DROP POLICY IF EXISTS "Students can insert own attendance" ON public.attendance;
DROP POLICY IF EXISTS "Students can view own attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teachers can view attendance" ON public.attendance;

CREATE POLICY "HODs can view attendance" ON public.attendance FOR SELECT USING (
  EXISTS (SELECT 1 FROM hod_profiles WHERE hod_profiles.id = attendance.hod_id AND hod_profiles.user_id = auth.uid())
);
CREATE POLICY "Students can insert own attendance" ON public.attendance FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM students s WHERE s.id = attendance.student_id AND s.user_id = auth.uid())
);
CREATE POLICY "Students can view own attendance" ON public.attendance FOR SELECT USING (
  EXISTS (SELECT 1 FROM students s WHERE s.id = attendance.student_id AND s.user_id = auth.uid())
);
CREATE POLICY "Teachers can view attendance" ON public.attendance FOR SELECT USING (
  EXISTS (SELECT 1 FROM teachers t JOIN hod_profiles h ON t.hod_id = h.id WHERE t.user_id = auth.uid() AND h.id = attendance.hod_id)
);

-- hod_profiles
DROP POLICY IF EXISTS "HODs can insert own profile" ON public.hod_profiles;
DROP POLICY IF EXISTS "HODs can update own profile" ON public.hod_profiles;
DROP POLICY IF EXISTS "HODs can view own profile" ON public.hod_profiles;

CREATE POLICY "HODs can insert own profile" ON public.hod_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "HODs can update own profile" ON public.hod_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "HODs can view own profile" ON public.hod_profiles FOR SELECT USING (auth.uid() = user_id);

-- leave_requests
DROP POLICY IF EXISTS "HODs can manage leave requests" ON public.leave_requests;
DROP POLICY IF EXISTS "Students can insert own leaves" ON public.leave_requests;
DROP POLICY IF EXISTS "Students can view own leaves" ON public.leave_requests;

CREATE POLICY "HODs can manage leave requests" ON public.leave_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM hod_profiles WHERE hod_profiles.id = leave_requests.hod_id AND hod_profiles.user_id = auth.uid())
);
CREATE POLICY "Students can insert own leaves" ON public.leave_requests FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM students s WHERE s.id = leave_requests.student_id AND s.user_id = auth.uid())
);
CREATE POLICY "Students can view own leaves" ON public.leave_requests FOR SELECT USING (
  EXISTS (SELECT 1 FROM students s WHERE s.id = leave_requests.student_id AND s.user_id = auth.uid())
);

-- location_config
DROP POLICY IF EXISTS "HODs can manage own location config" ON public.location_config;
DROP POLICY IF EXISTS "Students can view location config" ON public.location_config;

CREATE POLICY "HODs can manage own location config" ON public.location_config FOR ALL USING (
  EXISTS (SELECT 1 FROM hod_profiles WHERE hod_profiles.id = location_config.hod_id AND hod_profiles.user_id = auth.uid())
);
CREATE POLICY "Students can view location config" ON public.location_config FOR SELECT USING (
  EXISTS (SELECT 1 FROM students s WHERE s.hod_id = location_config.hod_id AND s.user_id = auth.uid())
);

-- students
DROP POLICY IF EXISTS "HODs can manage their students" ON public.students;
DROP POLICY IF EXISTS "Students can update own record" ON public.students;
DROP POLICY IF EXISTS "Students can view own record" ON public.students;
DROP POLICY IF EXISTS "Teachers can view students" ON public.students;

CREATE POLICY "HODs can manage their students" ON public.students FOR ALL USING (
  EXISTS (SELECT 1 FROM hod_profiles WHERE hod_profiles.id = students.hod_id AND hod_profiles.user_id = auth.uid())
);
CREATE POLICY "Students can update own record" ON public.students FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Students can view own record" ON public.students FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Teachers can view students" ON public.students FOR SELECT USING (
  EXISTS (SELECT 1 FROM teachers t WHERE t.user_id = auth.uid() AND t.hod_id = students.hod_id)
);

-- teachers
DROP POLICY IF EXISTS "HODs can manage their teachers" ON public.teachers;
DROP POLICY IF EXISTS "Teachers can update own record" ON public.teachers;
DROP POLICY IF EXISTS "Teachers can view own record" ON public.teachers;

CREATE POLICY "HODs can manage their teachers" ON public.teachers FOR ALL USING (
  EXISTS (SELECT 1 FROM hod_profiles WHERE hod_profiles.id = teachers.hod_id AND hod_profiles.user_id = auth.uid())
);
CREATE POLICY "Teachers can update own record" ON public.teachers FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Teachers can view own record" ON public.teachers FOR SELECT USING (user_id = auth.uid());

-- user_roles
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view own role" ON public.user_roles;

CREATE POLICY "Users can insert own role" ON public.user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
