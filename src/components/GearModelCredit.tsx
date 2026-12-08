import { gearModel } from "@/data/gear-model";

export default function GearModelCredit() {
  return <p className="gear-model-credit"><a href={gearModel.source} target="_blank" rel="noopener noreferrer" title={`${gearModel.title} by ${gearModel.author}`}>Gear 5 · {gearModel.author}</a><a href={gearModel.license} target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p>;
}
