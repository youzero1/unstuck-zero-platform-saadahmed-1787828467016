import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  FileText,
  Loader2,
  RotateCcw,
  Square,
  Upload,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { OPENINGS } from "@/lib/careers/openings";
import { questionsForTeam, type InterviewQuestion } from "@/lib/careers/culture";
import { supabase } from "@/lib/supabaseClient";

type Recording = { blob: Blob; url: string; seconds: number };

function useCountdown(active: boolean, from: number, onDone: () => void) {
  const [left, setLeft] = useState(from);
  useEffect(() => {
    if (!active) {
      setLeft(from);
      return;
    }
    setLeft(from);
    const t = setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          clearInterval(t);
          onDone();
          return 0;
        }
        return v - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, from]);
  return left;
}

function QuestionRecorder({
  question,
  index,
  total,
  recording,
  onRecorded,
}: {
  question: InterviewQuestion;
  index: number;
  total: number;
  recording?: Recording;
  onRecorded: (r: Recording) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedAt = useRef<number>(0);
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = () => {
    recorderRef.current?.state === "recording" && recorderRef.current.stop();
  };
  const left = useCountdown(isRecording, question.seconds, stop);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play().catch(() => {});
      }
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : MediaRecorder.isTypeSupported("video/webm")
          ? "video/webm"
          : "";
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: mime || "video/webm" });
        const seconds = Math.round((Date.now() - startedAt.current) / 1000);
        onRecorded({ blob, url: URL.createObjectURL(blob), seconds });
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        if (videoRef.current) videoRef.current.srcObject = null;
        setIsRecording(false);
      };
      recorderRef.current = rec;
      startedAt.current = Date.now();
      rec.start();
      setIsRecording(true);
    } catch {
      setError("We could not reach your camera. Check browser permissions and try again.");
    }
  };

  return (
    <div className="border border-border bg-card/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-pixel text-xs uppercase tracking-[0.14em] text-accent">
            Question {index + 1} of {total}
          </p>
          <p className="mt-2 text-sm leading-relaxed md:text-base">{question.prompt}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Up to {question.seconds} seconds. Retake as many times as you like, we only keep the last one.
          </p>
        </div>
        {recording ? (
          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-accent" />
        ) : (
          <Circle className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" />
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="relative aspect-video w-full overflow-hidden border border-border bg-background/70">
          {recording && !isRecording ? (
            <video src={recording.url} controls playsInline className="h-full w-full object-cover" />
          ) : (
            <video ref={videoRef} playsInline muted className="h-full w-full object-cover" />
          )}
          {isRecording ? (
            <div className="absolute left-3 top-3 flex items-center gap-2 border border-accent/60 bg-background/80 px-2 py-1">
              <span className="h-2 w-2 animate-pulse bg-accent" />
              <span className="font-mono text-xs text-accent">{left}s left</span>
            </div>
          ) : null}
        </div>

        <div className="flex gap-2 md:flex-col">
          {isRecording ? (
            <Button type="button" onClick={stop} variant="outline" className="rounded-full">
              <Square className="mr-1 h-4 w-4" /> Stop
            </Button>
          ) : (
            <Button
              type="button"
              onClick={start}
              className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {recording ? <RotateCcw className="mr-1 h-4 w-4" /> : <Video className="mr-1 h-4 w-4" />}
              {recording ? "Retake" : "Record answer"}
            </Button>
          )}
        </div>
      </div>

      {error ? <p className="mt-3 text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export default function CareerApply() {
  const { roleId } = useParams({ strict: false }) as { roleId?: string };
  const role = useMemo(() => OPENINGS.find((r) => r.id === roleId), [roleId]);
  const questions = useMemo(() => questionsForTeam(role?.team ?? "Core team"), [role]);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    location: "",
    phone: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
    notes: "",
  });
  const [resume, setResume] = useState<File | null>(null);
  const [recordings, setRecordings] = useState<Record<string, Recording>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  if (!role) {
    return (
      <div className="min-h-screen bg-background px-4 pt-32">
        <div className="mx-auto max-w-[720px] text-center">
          <h1 className="font-pixel text-3xl">That role is not open</h1>
          <p className="mt-3 text-sm text-muted-foreground">It may have been filled or renamed.</p>
          <Button asChild className="mt-6 rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
            <Link to="/careers">See all openings</Link>
          </Button>
        </div>
      </div>
    );
  }

  const recordedCount = Object.keys(recordings).length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    if (recordedCount === 0) {
      toast.error("Record at least the first video answer. It is the part we actually watch.");
      return;
    }
    setSubmitting(true);
    try {
      const folder = `${role.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      let resumePath: string | null = null;
      if (resume) {
        const ext = resume.name.split(".").pop() ?? "pdf";
        const path = `${folder}/resume.${ext}`;
        const { error } = await supabase.storage.from("career-uploads").upload(path, resume, {
          contentType: resume.type || "application/octet-stream",
          upsert: true,
        });
        if (error) throw error;
        resumePath = path;
      }

      const videoAnswers: { question_id: string; prompt: string; path: string; seconds: number }[] = [];
      for (const q of questions) {
        const rec = recordings[q.id];
        if (!rec) continue;
        const path = `${folder}/${q.id}.webm`;
        const { error } = await supabase.storage.from("career-uploads").upload(path, rec.blob, {
          contentType: "video/webm",
          upsert: true,
        });
        if (error) throw error;
        videoAnswers.push({ question_id: q.id, prompt: q.prompt, path, seconds: rec.seconds });
      }

      const { error: insertError } = await supabase.from("job_applications").insert({
        role_id: role.id,
        role_title: role.title,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        location: form.location.trim() || null,
        phone: form.phone.trim() || null,
        linkedin_url: form.linkedin_url.trim() || null,
        github_url: form.github_url.trim() || null,
        portfolio_url: form.portfolio_url.trim() || null,
        resume_path: resumePath,
        video_answers: videoAnswers,
        notes: form.notes.trim() || null,
      });
      if (insertError) throw insertError;

      setDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen bg-background px-4 pt-28 md:pt-36">
        <div className="mx-auto max-w-[640px] border-2 border-accent/40 bg-accent/5 p-8 text-center md:p-12">
          <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
          <h1 className="mt-4 font-pixel text-3xl">That is it. You are in the pile.</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            We are collecting early applications now and review every video. You will hear back from
            a human with a yes, a no, or a follow-up question. Nothing disappears into a portal here.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
              <Link to="/careers">Back to openings</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link to="/">Go to Summon</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="px-4 pb-8 pt-24 md:px-6 md:pt-32">
        <div className="mx-auto max-w-[880px]">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} /> All openings
          </Link>
          <p className="mt-6 font-pixel text-xs uppercase tracking-[0.16em] text-accent">Applying for</p>
          <h1 className="mt-2 font-pixel text-3xl leading-tight md:text-5xl">{role.title}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {role.location} &middot; {role.type} &middot; {role.pay}
          </p>
          <p className="mt-5 max-w-[620px] text-sm leading-relaxed text-muted-foreground">
            No cover letter. Answer a few questions on camera, drop your links, attach a resume if you
            have one. Takes about ten minutes and you can retake every answer.
          </p>
        </div>
      </section>

      <form onSubmit={submit} className="px-4 pb-20 md:px-6">
        <div className="mx-auto max-w-[880px] space-y-10">
          {/* Step 1 */}
          <div>
            <h2 className="font-pixel text-2xl">1. Who you are</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="full_name">Full name</Label>
                <Input id="full_name" value={form.full_name} onChange={set("full_name")} required className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={form.email} onChange={set("email")} required className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="location">Where you are based</Label>
                <Input id="location" value={form.location} onChange={set("location")} placeholder="City, country" className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input id="phone" value={form.phone} onChange={set("phone")} className="mt-1.5" />
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div>
            <h2 className="font-pixel text-2xl">2. Your links and resume</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Bring whatever proves you can do the work. Not every role needs every field.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="linkedin_url">LinkedIn</Label>
                <Input id="linkedin_url" value={form.linkedin_url} onChange={set("linkedin_url")} placeholder="https://linkedin.com/in/..." className="mt-1.5" />
              </div>
              <div>
                <Label htmlFor="github_url">GitHub</Label>
                <Input id="github_url" value={form.github_url} onChange={set("github_url")} placeholder="https://github.com/..." className="mt-1.5" />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="portfolio_url">Portfolio, live work or anything else</Label>
                <Input id="portfolio_url" value={form.portfolio_url} onChange={set("portfolio_url")} placeholder="https://" className="mt-1.5" />
              </div>
            </div>

            <label
              htmlFor="resume"
              className="mt-4 flex cursor-pointer items-center gap-3 border border-dashed border-border bg-card/50 p-4 text-sm transition-colors hover:border-accent/60"
            >
              {resume ? <FileText className="h-5 w-5 text-accent" /> : <Upload className="h-5 w-5 text-muted-foreground" />}
              <span className={cn(resume ? "text-foreground" : "text-muted-foreground")}>
                {resume ? resume.name : "Attach a resume (PDF, DOC or DOCX, optional)"}
              </span>
              <input
                id="resume"
                type="file"
                accept=".pdf,.doc,.docx,application/pdf"
                className="hidden"
                onChange={(e) => setResume(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          {/* Step 3 */}
          <div>
            <h2 className="font-pixel text-2xl">3. Video interview</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Recorded right here in the browser, nothing to install. {recordedCount} of {questions.length} answered.
            </p>
            <div className="mt-5 space-y-4">
              {questions.map((q, i) => (
                <QuestionRecorder
                  key={q.id}
                  question={q}
                  index={i}
                  total={questions.length}
                  {...(recordings[q.id] ? { recording: recordings[q.id]! } : {})}
                  onRecorded={(r) => setRecordings((prev) => ({ ...prev, [q.id]: r }))}
                />
              ))}
            </div>
          </div>

          {/* Step 4 */}
          <div>
            <h2 className="font-pixel text-2xl">4. Anything else</h2>
            <Textarea
              value={form.notes}
              onChange={set("notes")}
              rows={4}
              placeholder="Something we would never guess from your resume."
              className="mt-4"
            />
          </div>

          <div className="border-2 border-accent/40 bg-accent/5 p-6">
            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full rounded-full bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading your application
                </>
              ) : (
                "Submit application"
              )}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Your videos and resume are stored privately and only seen by the Summon hiring team.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
