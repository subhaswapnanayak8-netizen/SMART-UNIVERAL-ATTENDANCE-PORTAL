
-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- HOD profiles
CREATE TABLE public.hod_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  college_name TEXT NOT NULL,
  department TEXT NOT NULL,
  hod_name TEXT NOT NULL,
  email TEXT NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.hod_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HODs can view own profile" ON public.hod_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "HODs can update own profile" ON public.hod_profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "HODs can insert own profile" ON public.hod_profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_hod_profiles_updated_at BEFORE UPDATE ON public.hod_profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Teachers table
CREATE TABLE public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  hod_id UUID NOT NULL REFERENCES public.hod_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  photo_url TEXT,
  password_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HODs can manage their teachers" ON public.teachers FOR ALL USING (
  EXISTS (SELECT 1 FROM public.hod_profiles WHERE id = hod_id AND user_id = auth.uid())
);
CREATE POLICY "Teachers can view own record" ON public.teachers FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Teachers can update own record" ON public.teachers FOR UPDATE USING (user_id = auth.uid());
CREATE TRIGGER update_teachers_updated_at BEFORE UPDATE ON public.teachers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Students table
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  hod_id UUID NOT NULL REFERENCES public.hod_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  class_level TEXT NOT NULL,
  email TEXT,
  photo_url TEXT,
  password_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HODs can manage their students" ON public.students FOR ALL USING (
  EXISTS (SELECT 1 FROM public.hod_profiles WHERE id = hod_id AND user_id = auth.uid())
);
CREATE POLICY "Teachers can view students" ON public.students FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.teachers t JOIN public.hod_profiles h ON t.hod_id = h.id WHERE t.user_id = auth.uid() AND h.id = hod_id)
);
CREATE POLICY "Students can view own record" ON public.students FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Students can update own record" ON public.students FOR UPDATE USING (user_id = auth.uid());
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Attendance records
CREATE TABLE public.attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  hod_id UUID NOT NULL REFERENCES public.hod_profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent')),
  marked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(student_id, date)
);

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HODs can view attendance" ON public.attendance FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.hod_profiles WHERE id = hod_id AND user_id = auth.uid())
);
CREATE POLICY "Teachers can view attendance" ON public.attendance FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.teachers t JOIN public.hod_profiles h ON t.hod_id = h.id WHERE t.user_id = auth.uid() AND h.id = hod_id)
);
CREATE POLICY "Students can view own attendance" ON public.attendance FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY "Students can insert own attendance" ON public.attendance FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);

-- Leave requests
CREATE TABLE public.leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  hod_id UUID NOT NULL REFERENCES public.hod_profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  num_days INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HODs can manage leave requests" ON public.leave_requests FOR ALL USING (
  EXISTS (SELECT 1 FROM public.hod_profiles WHERE id = hod_id AND user_id = auth.uid())
);
CREATE POLICY "Students can view own leaves" ON public.leave_requests FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE POLICY "Students can insert own leaves" ON public.leave_requests FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.students s WHERE s.id = student_id AND s.user_id = auth.uid())
);
CREATE TRIGGER update_leave_requests_updated_at BEFORE UPDATE ON public.leave_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Location configuration
CREATE TABLE public.location_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hod_id UUID NOT NULL UNIQUE REFERENCES public.hod_profiles(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  radius_meters DOUBLE PRECISION NOT NULL DEFAULT 200,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.location_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "HODs can manage own location config" ON public.location_config FOR ALL USING (
  EXISTS (SELECT 1 FROM public.hod_profiles WHERE id = hod_id AND user_id = auth.uid())
);
CREATE POLICY "Students can view location config" ON public.location_config FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.students s WHERE s.hod_id = hod_id AND s.user_id = auth.uid())
);
CREATE TRIGGER update_location_config_updated_at BEFORE UPDATE ON public.location_config FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- User roles
CREATE TYPE public.app_role AS ENUM ('hod', 'teacher', 'student');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE(user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own role" ON public.user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;
