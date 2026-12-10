import Image from "next/image";
import Link from "next/link";
import ExperienceContent from "./ExperienceContent";
import profilePic from "../../../public/profilepic.png";

interface Props {
  view: "profile" | "experience";
  onViewChange: (view: "profile" | "experience") => void;
}

export default function AboutContent({ view, onViewChange }: Props) {
  return (
    <div className="space-y-6">
      <nav aria-label="About views" className="wos-view-switch">
        <button type="button" aria-pressed={view === "profile"} onClick={() => onViewChange("profile")}>About me</button>
        <button type="button" aria-pressed={view === "experience"} onClick={() => onViewChange("experience")}>Experience</button>
      </nav>
      {view === "experience" ? (
        <ExperienceContent />
      ) : (
      <>
      <header className="grid grid-cols-[5rem_minmax(0,1fr)] items-start gap-x-4 gap-y-3 sm:grid-cols-[6rem_minmax(0,1fr)]">
        <Image
          src={profilePic}
          alt="Jesus O.Bulan"
          width={96}
          height={120}
          sizes="96px"
          className="h-24 w-20 rounded-xl object-cover object-[50%_32%] sm:row-span-2 sm:h-[7.5rem] sm:w-24"
        />
        <div className="min-w-0 space-y-2">
          <h2 className="text-2xl font-semibold tracking-tight">About me</h2>
          <p className="text-base font-medium">I’m Jesus.</p>
        </div>
        <p className="col-span-2 text-sm leading-relaxed text-[var(--wos-docker-copy)] sm:col-span-1">
          I’m a software development student in Antwerp. I work on both the interfaces people use and the APIs behind them.
        </p>
      </header>

      <section className="space-y-3" aria-labelledby="about-study-title">
        <h3 id="about-study-title" className="text-base font-semibold">Study & projects</h3>
        <p className="text-sm leading-relaxed">
          I completed my associate degree in Programming at AP University College Antwerp in 2025, with distinction. I’m now taking the fast-track bachelor’s in IT & Software.
        </p>
        <p className="text-sm leading-relaxed">
          I’m building Solace to keep track of training, school deadlines, books and manga. At Brightest, I helped build a tool that generates test code. My next internship is at Devoteam, from February to May 2027.
        </p>
      </section>

      <section className="space-y-2" aria-labelledby="about-interests-title">
        <h3 id="about-interests-title" className="text-base font-semibold">Away from code</h3>
        <p className="text-sm leading-relaxed">
          I train, and I 3D-print knick-knacks and things for school.
        </p>
      </section>

      <Link href="/blog" className="wos-text-link">Read the blog <span aria-hidden="true">↗</span></Link>

      <p className="border-t border-white/10 pt-4 text-xs leading-relaxed text-[var(--wos-docker-copy)]">
        Map data ©{" "}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-[var(--wos-ink)]">
          OpenStreetMap contributors
        </a>
      </p>
      </>
      )}
    </div>
  );
}
