"use client";

import { ArrowLeft, ArrowRight, Check, Flame, Flower2, GlassWater, Hexagon, Leaf, MessageCircle, Package, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/data";
import { useStore } from "@/lib/store";
import type { Product } from "@/lib/types";

type Choice = { id: string; name: string; description: string; price: number; icon: React.ReactNode };

const shapes: Choice[] = [
  { id: "pillar", name: "Pillar Candle", description: "Classic cylindrical shape, perfect for any décor", price: 299, icon: <Flame /> },
  { id: "jar", name: "Glass Jar Candle", description: "Elegant reusable glass container", price: 399, icon: <GlassWater /> },
  { id: "tea-light", name: "Tea Light Set", description: "Set of 6 for soft ambient lighting", price: 199, icon: <Sparkles /> },
  { id: "votive", name: "Votive Candle", description: "Decorative candle for intimate spaces", price: 249, icon: <Package /> }
];

const waxes: Choice[] = [
  { id: "soy", name: "Soy Wax", description: "Eco-friendly, clean and long burning", price: 50, icon: <Leaf /> },
  { id: "beeswax", name: "Pure Beeswax", description: "Premium natural wax with a honey note", price: 100, icon: <Hexagon /> },
  { id: "coconut", name: "Coconut Wax", description: "Sustainable with excellent scent throw", price: 75, icon: <Flower2 /> },
  { id: "paraffin", name: "Paraffin Wax", description: "Traditional choice with vibrant colour", price: 0, icon: <Flame /> }
];

const fragrances: Choice[] = [
  { id: "rose", name: "Rose", description: "Classic romantic floral", price: 30, icon: <Flower2 /> },
  { id: "lavender", name: "Lavender", description: "Calming and relaxing", price: 25, icon: <Flower2 /> },
  { id: "jasmine", name: "Jasmine", description: "Exotic and intoxicating", price: 35, icon: <Flower2 /> },
  { id: "citrus", name: "Citrus Burst", description: "Energising orange and lemon", price: 20, icon: <Sparkles /> },
  { id: "vanilla", name: "Vanilla", description: "Warm and comforting", price: 30, icon: <Flame /> },
  { id: "sandalwood", name: "Sandalwood", description: "Meditative and grounding", price: 40, icon: <Leaf /> },
  { id: "unscented", name: "Unscented", description: "Pure wax, no fragrance", price: 0, icon: <Check /> }
];

export function CustomCandleBuilder() {
  const [step, setStep] = useState(1);
  const [shape, setShape] = useState<Choice>();
  const [wax, setWax] = useState<Choice>();
  const [fragrance, setFragrance] = useState<Choice>();
  const [color, setColor] = useState("");
  const [instructions, setInstructions] = useState("");
  const [quantity, setQuantity] = useState(1);
  const add = useStore((state) => state.add);
  const total = useMemo(() => ((shape?.price ?? 0) + (wax?.price ?? 0) + (fragrance?.price ?? 0)) * quantity, [shape, wax, fragrance, quantity]);
  const selected = step === 1 ? shape : step === 2 ? wax : fragrance;
  const options = step === 1 ? shapes : step === 2 ? waxes : fragrances;
  const whatsappHref = useMemo(() => {
    const message = [
      "Hi Aangan Artistry, I want to make a custom candle.",
      `Shape: ${shape?.name ?? "Not selected"}`,
      `Wax: ${wax?.name ?? "Not selected"}`,
      `Fragrance: ${fragrance?.name ?? "Not selected"}`,
      `Preferred colour: ${color || "Open to suggestions"}`,
      `Quantity: ${quantity}`,
      `Special instructions: ${instructions || "None"}`,
      `Estimated price: ${formatCurrency(total)}`
    ].join("\n");
    return `https://wa.me/917000342831?text=${encodeURIComponent(message)}`;
  }, [color, fragrance, instructions, quantity, shape, total, wax]);

  function next() {
    if (step < 4 && selected) setStep(step + 1);
  }

  function addCustomCandle() {
    if (!shape || !wax || !fragrance) return;
    const product: Product = {
      id: `custom-${shape.id}-${wax.id}-${fragrance.id}-${color || "natural"}-${instructions.slice(0, 12)}`,
      name: `Custom ${shape.name}`,
      subtitle: `${wax.name} · ${fragrance.name}${color ? ` · ${color}` : ""}`,
      description: instructions || "Made to your custom candle selections.",
      price: total / quantity,
      category: shape.id === "jar" ? "Jar" : shape.id === "tea-light" ? "Tealight" : "Sculptural",
      fragrance: fragrance.name,
      burnTime: "Confirmed after review",
      tone: "#F4A261",
      badge: "Custom",
      imageUrl: "/assets/candles.png",
      imageAlt: "Custom Aangan Artistry candle",
      imagePosition: "50% 50%"
    };
    for (let index = 0; index < quantity; index += 1) add(product);
  }

  return (
    <section className="custom-candles" id="custom-candles">
      <div className="container">
        <div className="custom-header">
          <h2>Custom Candle Builder</h2>
          <p>Design a candle that matches your style. Every custom piece is handcrafted by Pushpa Singh at Aangan Artistry.</p>
        </div>
        <div className="custom-builder">
          <div className="builder-steps">
            {["Shape", "Wax Type", "Fragrance", "Details"].map((label, index) => (
              <button key={label} className={`builder-step-tab ${step === index + 1 ? "active" : ""} ${step > index + 1 ? "complete" : ""}`} onClick={() => step > index + 1 && setStep(index + 1)}>
                <span>{step > index + 1 ? <Check /> : index + 1}</span><b>{label}</b>
              </button>
            ))}
          </div>

          {step < 4 ? (
            <div className="builder-panel">
              <h3>{step === 1 ? "Choose Your Candle Shape" : step === 2 ? "Select Your Wax Type" : "Choose Your Fragrance"}</h3>
              <div className={`builder-options ${step === 3 ? "builder-options--fragrance" : ""}`}>
                {options.map((option) => (
                  <button key={option.id} className={`builder-option ${selected?.id === option.id ? "selected" : ""}`} onClick={() => step === 1 ? setShape(option) : step === 2 ? setWax(option) : setFragrance(option)}>
                    <span className="option-icon">{option.icon}</span><h4>{option.name}</h4><p>{option.description}</p><strong>{option.price ? `${step === 1 ? "" : "+"}${formatCurrency(option.price)}` : "No extra cost"}</strong>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="builder-panel">
              <h3>Final Details & Order Summary</h3>
              <div className="builder-final">
                <div className="custom-summary">
                  <h4>Your Selection</h4>
                  <p><span>Shape</span><strong>{shape?.name}</strong></p>
                  <p><span>Wax Type</span><strong>{wax?.name}</strong></p>
                  <p><span>Fragrance</span><strong>{fragrance?.name}</strong></p>
                  <p className="custom-total"><span>Total Price</span><strong>{formatCurrency(total)}</strong></p>
                </div>
                <div className="custom-fields">
                  <label>Preferred colour (optional)<input value={color} onChange={(event) => setColor(event.target.value)} placeholder="e.g. Deep red, natural white" /></label>
                  <label>Quantity<input type="number" min={1} max={10} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(10, Number(event.target.value))))} /></label>
                  <label>Special instructions (optional)<textarea rows={4} value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Gift message, finish, occasion or other request..." /></label>
                  <button className="btn btn-primary" onClick={addCustomCandle}><Flame /> Add Custom Candle to Cart</button>
                  <a className="btn btn-whatsapp" href={whatsappHref} target="_blank" rel="noopener noreferrer"><MessageCircle /> Talk with us</a>
                </div>
              </div>
            </div>
          )}

          <div className="builder-nav">
            <button className="btn btn-secondary" disabled={step === 1} onClick={() => setStep(step - 1)}><ArrowLeft /> Previous</button>
            {step < 4 && <button className="btn btn-primary" disabled={!selected} onClick={next}>Next <ArrowRight /></button>}
          </div>
          <div className="builder-price">Estimated Price: <strong>{formatCurrency(total)}</strong><small>*Final price confirmed upon order review</small></div>
        </div>
      </div>
    </section>
  );
}
