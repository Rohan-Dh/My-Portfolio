import { useRef } from "react";
import { ArrowDownRight, ArrowUpRight, Download, Mail } from "lucide-react";
import { profile } from "@/data/profile";
import SignalPortrait from "./SignalPortrait";
import RoleCycler from "./RoleCycler";
import "./Hero.css";

const Hero = () => {
  const hero = useRef<HTMLDivElement>(null);
  return (
  <section id="top" aria-labelledby="top-h">
    <div ref={hero} className="hero-static hero-editorial">
      <SignalPortrait hero={hero} />
      <div className="hero-copy-wrap">
        <div className="hero-copy">
          <p className="hero-kicker" aria-hidden="true"><span>Captain's log</span><i />{profile.location}</p>
          <h1 id="top-h" className="hero-name">
            <span className="hero-first-name">{profile.name.split(" ")[0]}</span>{" "}
            <span className="hero-last-name">{profile.name.split(" ").slice(1).join(" ")}</span>
          </h1>
          <div className="hero-role"><RoleCycler /></div>
          <p className="hero-pitch">{profile.pitch}</p>
          <ul className="hero-details">
            <li>{profile.company} ({profile.product}) · since {profile.joined}</li>
            <li className="hero-availability"><span aria-hidden="true" />{profile.status}</li>
          </ul>
          <div className="hero-actions">
            <a href={profile.resume} download className="hero-button hero-button-primary"><Download aria-hidden="true" />Download résumé<ArrowUpRight aria-hidden="true" /></a>
            <a href={`mailto:${profile.email}`} className="hero-button hero-button-secondary"><Mail aria-hidden="true" />Email<ArrowUpRight aria-hidden="true" /></a>
          </div>
        </div>
      </div>
      <a href="#projects" className="hero-work-link">Explore work<ArrowDownRight aria-hidden="true" /></a>
    </div>
  </section>
  );
};

export default Hero;
