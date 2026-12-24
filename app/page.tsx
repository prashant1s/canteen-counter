import { Bike, Calculator, History, Soup } from "lucide-react";
import { QuoteCalculator } from "../components/QuoteCalculator";

export default function Home() {
  return <>
    <header className="topbar"><div className="container nav-inner">
      <a className="brand" href="./"><span><Soup size={24}/></span>Canteen Counter</a>
      <nav aria-label="Main navigation"><a href="#calculator"><Calculator size={16}/>Calculator</a><a href="#recent"><History size={16}/>Recent quotes</a></nav>
    </div></header>
    <main className="container">
      <section className="hero">
        <div className="hero-copy"><span className="radius"><Bike size={16}/>3 km delivery radius</span>
          <h1>Campus delivery <em>quote.</em></h1>
          <p>See what your canteen order will cost before it reaches your door.</p>
        </div>
        <div className="tray" role="img" aria-label="Illustration of a campus lunch tray with chapati, rice, curry and chai"/>
      </section>
      <QuoteCalculator/>
    </main>
  </>;
}
