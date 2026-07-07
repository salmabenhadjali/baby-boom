'use client';

import { useMemo, useState } from 'react';

const MATERNITY_IJ_MAX = 104.02; // plafond IJ maternité 2026 Ameli
const MATERNITY_DAYS = 112; // 16 semaines, premier ou deuxième enfant, grossesse simple
const PMSS_2026 = 4005;
const BIRTH_GRANT = 1093.08;

function euro(value: number) {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value || 0);
}

export default function Page() {
  const [netPaid, setNetPaid] = useState(5656);
  const [monthlyExpenses, setMonthlyExpenses] = useState(5656);
  const [brut1, setBrut1] = useState(4766);
  const [brut2, setBrut2] = useState(5009);
  const [brut3, setBrut3] = useState(5000);
  const [takeExtraLeave, setTakeExtraLeave] = useState(true);
  const [extraMonths, setExtraMonths] = useState(2);
  const [cafEligible, setCafEligible] = useState(false);
  const [buffer, setBuffer] = useState(1500);

  const results = useMemo(() => {
    const avgBrut = (brut1 + brut2 + brut3) / 3;
    const cappedBrut = Math.min(avgBrut, PMSS_2026);
    // Approximation proche du plafond : salaire soumis à cotisations plafonné, moins forfait 21 %, divisé par 30,42.
    const estimatedDailyIj = Math.min(MATERNITY_IJ_MAX, (cappedBrut * 0.79) / 30.42);
    const maternityTotal = estimatedDailyIj * MATERNITY_DAYS;
    const maternityMonthlyEquivalent = estimatedDailyIj * 30;

    const extraMonth1 = takeExtraLeave && extraMonths >= 1 ? Math.min(netPaid, PMSS_2026) * 0.7 : 0;
    const extraMonth2 = takeExtraLeave && extraMonths >= 2 ? Math.min(netPaid, PMSS_2026) * 0.6 : 0;
    const caf = cafEligible ? BIRTH_GRANT : 0;

    const monthlyGapMaternity = Math.max(0, monthlyExpenses - maternityMonthlyEquivalent);
    const maternityGapTotal = monthlyGapMaternity * (MATERNITY_DAYS / 30);
    const extraGap1 = takeExtraLeave && extraMonths >= 1 ? Math.max(0, monthlyExpenses - extraMonth1) : 0;
    const extraGap2 = takeExtraLeave && extraMonths >= 2 ? Math.max(0, monthlyExpenses - extraMonth2) : 0;
    const recommendedSavings = maternityGapTotal + extraGap1 + extraGap2 - caf + buffer;

    return { avgBrut, estimatedDailyIj, maternityTotal, maternityMonthlyEquivalent, extraMonth1, extraMonth2, caf, monthlyGapMaternity, recommendedSavings };
  }, [brut1, brut2, brut3, netPaid, monthlyExpenses, takeExtraLeave, extraMonths, cafEligible, buffer]);

  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">Portage salarial · Projet bébé</p>
        <h1>Simulateur budget congé maternité</h1>
        <p>Estime les indemnités CPAM, le congé supplémentaire de naissance, la prime CAF et l'épargne à prévoir pour garder le même rythme de vie.</p>
      </section>

      <section className="grid">
        <div className="card form">
          <h2>Hypothèses</h2>
          <label>Salaire net payé mensuel actuel<input type="number" value={netPaid} onChange={e => setNetPaid(+e.target.value)} /></label>
          <label>Dépenses mensuelles à maintenir<input type="number" value={monthlyExpenses} onChange={e => setMonthlyExpenses(+e.target.value)} /></label>
          <label>Brut mois -3<input type="number" value={brut1} onChange={e => setBrut1(+e.target.value)} /></label>
          <label>Brut mois -2<input type="number" value={brut2} onChange={e => setBrut2(+e.target.value)} /></label>
          <label>Brut mois -1<input type="number" value={brut3} onChange={e => setBrut3(+e.target.value)} /></label>
          <label>Épargne sécurité en plus<input type="number" value={buffer} onChange={e => setBuffer(+e.target.value)} /></label>

          <div className="row">
            <input id="extra" type="checkbox" checked={takeExtraLeave} onChange={e => setTakeExtraLeave(e.target.checked)} />
            <label htmlFor="extra">Inclure le congé supplémentaire</label>
          </div>
          <label>Nombre de mois supplémentaires
            <select value={extraMonths} onChange={e => setExtraMonths(+e.target.value)}>
              <option value={1}>1 mois</option>
              <option value={2}>2 mois</option>
            </select>
          </label>
          <div className="row">
            <input id="caf" type="checkbox" checked={cafEligible} onChange={e => setCafEligible(e.target.checked)} />
            <label htmlFor="caf">Prime de naissance CAF éligible</label>
          </div>
        </div>

        <div className="card results">
          <h2>Résultat estimatif</h2>
          <div className="metric"><span>Brut moyen pris en compte</span><strong>{euro(results.avgBrut)}</strong></div>
          <div className="metric"><span>IJ maternité estimée / jour</span><strong>{euro(results.estimatedDailyIj)}</strong></div>
          <div className="metric"><span>Équivalent mensuel maternité</span><strong>{euro(results.maternityMonthlyEquivalent)}</strong></div>
          <div className="metric"><span>Total congé maternité 16 semaines</span><strong>{euro(results.maternityTotal)}</strong></div>
          <div className="metric"><span>Congé supp. mois 1</span><strong>{euro(results.extraMonth1)}</strong></div>
          <div className="metric"><span>Congé supp. mois 2</span><strong>{euro(results.extraMonth2)}</strong></div>
          <div className="metric"><span>Prime naissance CAF</span><strong>{euro(results.caf)}</strong></div>
          <div className="highlight"><span>Épargne recommandée</span><strong>{euro(Math.max(0, results.recommendedSavings))}</strong></div>
          <p className="note">Simulation indicative. Les droits réels dépendent de la CPAM, de Seven Portage, de la CAF et des textes applicables au moment de la naissance.</p>
        </div>
      </section>
    </main>
  );
}
