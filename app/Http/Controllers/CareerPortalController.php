<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CareerPortalController extends Controller
{
    public function index(string $careerSlug): Response
    {
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404, 'Portal karir perusahaan tidak ditemukan atau sedang nonaktif.');

        $jobs = DB::table('job_postings')
            ->leftJoin('branches', 'branches.id', '=', 'job_postings.branch_id')
            ->leftJoin('departments', 'departments.id', '=', 'job_postings.department_id')
            ->where('job_postings.company_id', $company->id)
            ->whereNull('job_postings.deleted_at')
            ->where('job_postings.status', 'open')
            ->orderByDesc('job_postings.id')
            ->get([
                'job_postings.id',
                'job_postings.title',
                'job_postings.description',
                'job_postings.employment_type',
                'job_postings.salary_min',
                'job_postings.salary_max',
                'job_postings.created_at',
                'branches.name as branch_name',
                'branches.city as branch_city',
                'departments.name as department_name',
            ]);

        return Inertia::render('Public/CareerPortal', [
            'company' => [
                'id' => $company->id,
                'name' => $company->name,
                'slug' => $company->slug,
                'industry' => $company->industry,
            ],
            'jobs' => $jobs,
            'applyBasePath' => request()->getHost() === $this->subdomainHost($company->slug)
                ? ''
                : "/karir/{$company->slug}",
        ]);
    }

    public function apply(Request $request, string $careerSlug, int $jobId): RedirectResponse
    {
        $company = $this->resolveCompanyBySlug($careerSlug);
        abort_unless($company !== null, 404);

        $job = DB::table('job_postings')
            ->where('id', $jobId)
            ->where('company_id', $company->id)
            ->whereNull('deleted_at')
            ->where('status', 'open')
            ->first();

        abort_unless($job !== null, 404, 'Lowongan tidak ditemukan atau sudah ditutup.');

        $data = $request->validate([
            'full_name' => 'required|string|max:150',
            'email' => 'required|email|max:150',
            'phone' => 'nullable|string|max:30',
            'linkedin_url' => 'nullable|url|max:255',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'notes' => 'nullable|string|max:1000',
        ]);

        $resumePath = null;
        if ($request->hasFile('resume')) {
            $file = $request->file('resume');
            $dir = storage_path('app/private/resumes/' . $company->id);
            if (! is_dir($dir)) {
                mkdir($dir, 0755, true);
            }
            $ext = strtolower($file->getClientOriginalExtension() ?: 'pdf');
            $filename = Str::uuid()->toString() . '.' . $ext;
            $file->move($dir, $filename);
            $resumePath = 'resumes/' . $company->id . '/' . $filename;
        }

        $existingApplicant = DB::table('applicants')
            ->where('company_id', $company->id)
            ->where('email', $data['email'])
            ->first();

        if ($existingApplicant) {
            $applicantId = $existingApplicant->id;
            DB::table('applicants')->where('id', $applicantId)->update([
                'full_name' => $data['full_name'],
                'phone' => $data['phone'] ?? $existingApplicant->phone,
                'linkedin_url' => $data['linkedin_url'] ?? $existingApplicant->linkedin_url,
                'resume_url' => $resumePath ?: $existingApplicant->resume_url,
                'updated_at' => now(),
            ]);
        } else {
            $applicantId = DB::table('applicants')->insertGetId([
                'company_id' => $company->id,
                'full_name' => $data['full_name'],
                'email' => $data['email'],
                'phone' => $data['phone'] ?? null,
                'resume_url' => $resumePath,
                'linkedin_url' => $data['linkedin_url'] ?? null,
                'source' => 'career_portal',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $alreadyApplied = DB::table('job_applications')
            ->where('company_id', $company->id)
            ->where('job_posting_id', $job->id)
            ->where('applicant_id', $applicantId)
            ->exists();

        if ($alreadyApplied) {
            return back()->withErrors(['email' => 'Email Anda sudah terdaftar melamar pada posisi ini.']);
        }

        DB::table('job_applications')->insert([
            'company_id' => $company->id,
            'job_posting_id' => $job->id,
            'applicant_id' => $applicantId,
            'stage' => 'applied',
            'notes' => $data['notes'] ?? null,
            'applied_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return back()->with('success', "Lamaran Anda untuk posisi {$job->title} berhasil dikirim ke {$company->name}.");
    }

    private function resolveCompanyBySlug(string $careerSlug): ?Company
    {
        $slug = strtolower(trim($careerSlug));
        if ($slug === '') {
            return null;
        }

        $company = Company::withoutGlobalScopes()
            ->where('slug', $slug)
            ->first();

        if (! $company) {
            return null;
        }

        $settings = is_array($company->settings) ? $company->settings : [];
        if (array_key_exists('career_enabled', $settings) && ! $settings['career_enabled']) {
            return null;
        }

        return $company;
    }

    private function subdomainHost(string $slug): string
    {
        $appHost = parse_url((string) config('app.url', 'https://tepathr.id'), PHP_URL_HOST) ?: 'tepathr.id';
        $rootHost = preg_replace('/^www\./', '', $appHost);

        return "{$slug}.{$rootHost}";
    }
}
