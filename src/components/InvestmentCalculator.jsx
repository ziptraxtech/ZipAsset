import { useState } from "react";
import { formatRs } from "../utils/format";

function InvestmentCalculator({
  segments,
  selectedSegmentId,
  selectedSegment,
  onSegmentChange,
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [vehiclesPerDay, setVehiclesPerDay] = useState(6);
  const [chargingTariff, setChargingTariff] = useState(18);
  const [powerCost, setPowerCost] = useState(8);

  const kwhPerVehicle = 2.5;
  const commissionRate = 0.15;
  const chargerPowerKw = Number(selectedSegment.power.match(/\d+(?:\.\d+)?/)?.[0]) || 0;
  const unitLimit = Math.max(1, Math.floor((chargerPowerKw * 24) / kwhPerVehicle));
  const effectiveVehiclesPerDay = Math.min(vehiclesPerDay, unitLimit);
  const monthlyKwh = effectiveVehiclesPerDay * kwhPerVehicle * 30;
  const monthlyRevenue = monthlyKwh * chargingTariff;
  const monthlyPowerCost = monthlyKwh * powerCost;
  const monthlyCommission = monthlyRevenue * commissionRate;
  const monthlyProfit = monthlyRevenue - monthlyPowerCost - monthlyCommission;
  const netMarginPerKwh = chargingTariff * (1 - commissionRate) - powerCost;
  const annualRevenue = monthlyRevenue * 12;
  const annualProfit = monthlyProfit * 12;
  const breakEvenMonths =
    monthlyProfit > 0 ? selectedSegment.price / monthlyProfit : null;
  const quietVehicles = Math.max(1, Math.floor(effectiveVehiclesPerDay * 0.67));
  const busyVehicles = Math.min(unitLimit, Math.ceil(effectiveVehiclesPerDay * 1.34));
  const estimateForVehicles = (vehicles) =>
    vehicles * kwhPerVehicle * 30 *
    (chargingTariff * (1 - commissionRate) - powerCost);

  return (
    <div className="calculator-shell h-full xl:self-stretch">
      <div className="pointer-events-none absolute -right-12 top-10 h-40 w-40 rounded-full bg-cyan-200/70 blur-3xl" />

      <div className={`calculator-panel ${isExpanded ? "calculator-panel-expanded" : "calculator-panel-collapsed"}`}>
        <button
          type="button"
          className="calculator-toggle"
          onClick={() => setIsExpanded((current) => !current)}
          aria-expanded={isExpanded}
        >
          <div className="calculator-toggle-main">
            <div>
              <div className="text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-[#2a56c6]">
                Earnings studio
              </div>
              <h3 className="mt-2 text-[1.9rem] font-black tracking-[-0.04em] text-slate-950">
                See How Much You Could Earn
              </h3>
            </div>

            <div className="calculator-toggle-action">
              <span className="calculator-toggle-label">
                {isExpanded ? "Collapse" : "Expand"}
              </span>
              <span className={`calculator-toggle-icon ${isExpanded ? "is-open" : ""}`}>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M5 8L10 13L15 8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>
          </div>

          <div className="calculator-summary-grid">
            <div className="calculator-summary-card calculator-summary-card-primary">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Selected asset
              </div>
              <div className="mt-2 text-lg font-black tracking-[-0.03em] text-slate-950">
                {selectedSegment.power}
              </div>
              <div className="mt-1 text-sm text-slate-600">{selectedSegment.name}</div>
            </div>

            <div className="calculator-summary-card">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Monthly revenue
              </div>
              <div className="mt-2 text-lg font-black tracking-[-0.03em] text-slate-950">
                {formatRs(monthlyRevenue.toFixed(2))}
              </div>
            </div>

            <div className="calculator-summary-card">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Net profit
              </div>
              <div className="mt-2 text-lg font-black tracking-[-0.03em] text-slate-950">
                {formatRs(monthlyProfit.toFixed(2))}
              </div>
            </div>
          </div>
        </button>

          <div className={`calculator-content ${isExpanded ? "is-expanded" : ""}`}>
          <div className="calculator-content-inner">
            <div className="mt-2 rounded-[24px] border border-white/75 bg-[linear-gradient(135deg,rgba(255,255,255,0.88),rgba(220,252,231,0.72))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[1.7rem] font-black tracking-[-0.04em] text-slate-950">
                    {selectedSegment.name}
                  </div>
                  <div className="mt-2 text-[1.05rem] text-slate-600">
                    {selectedSegment.power} • {selectedSegment.useCase}
                  </div>
                </div>
                <div className="rounded-full bg-slate-950 px-4 py-2 text-sm font-bold text-white">
                  {formatRs(selectedSegment.price)}
                </div>
              </div>
            </div>

            <div className="mt-8">
              <label htmlFor="segmentSelect" className="mb-2.5 block text-[1.05rem] font-semibold text-slate-900">
                Choose your charger
              </label>
              <select
                id="segmentSelect"
                value={selectedSegmentId}
                onChange={(event) => onSegmentChange(event.target.value)}
                className="w-full rounded-[22px] border border-slate-200 bg-white px-4 py-3.5 text-slate-900 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
              >
                {segments.map((segment) => (
                  <option key={segment.id} value={segment.id}>
                    {segment.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6">
              <label htmlFor="trafficRange" className="mb-2.5 block text-[1.05rem] font-semibold text-slate-900">
                How busy is your location?
              </label>
              <div className="mb-2 text-right text-[1.05rem] font-black text-cyan-700">
                {effectiveVehiclesPerDay} vehicles/day
              </div>
              <input
                id="trafficRange"
                type="range"
                min="1"
                max={unitLimit}
                step="1"
                value={effectiveVehiclesPerDay}
                onChange={(event) => setVehiclesPerDay(Number(event.target.value))}
                className="slider-track w-full"
              />
              <div className="mt-2 flex justify-between text-sm text-slate-500">
                <span>Quiet</span>
                <span>Moderate</span>
                <span>Busy</span>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <label className="rounded-[18px] border border-slate-200 bg-white p-4">
                <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  You charge
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <span className="font-bold text-slate-700">₹</span>
                  <input
                    type="number"
                    min="1"
                    value={chargingTariff}
                    onChange={(event) => setChargingTariff(Math.max(1, Number(event.target.value) || 1))}
                    className="w-full bg-transparent text-lg font-black text-slate-950 outline-none"
                  />
                  <span className="whitespace-nowrap text-sm text-slate-500">/ kWh</span>
                </span>
              </label>
              <label className="rounded-[18px] border border-slate-200 bg-white p-4">
                <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Your power cost
                </span>
                <span className="mt-2 flex items-center gap-2">
                  <span className="font-bold text-slate-700">₹</span>
                  <input
                    type="number"
                    min="0"
                    value={powerCost}
                    onChange={(event) => setPowerCost(Math.max(0, Number(event.target.value) || 0))}
                    className="w-full bg-transparent text-lg font-black text-slate-950 outline-none"
                  />
                  <span className="whitespace-nowrap text-sm text-slate-500">/ kWh</span>
                </span>
              </label>
              <div className="rounded-[18px] border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  kWh per vehicle
                </div>
                <div className="mt-2 text-lg font-black text-slate-950">{kwhPerVehicle} kWh</div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="metric-tile p-4">
                <div className="text-[1.05rem] text-slate-500">Estimated monthly earnings</div>
                <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                  {formatRs(monthlyRevenue.toFixed(2))}
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  Approximately {formatRs(annualRevenue.toFixed(0))} a year
                </div>
              </div>
              <div className="metric-tile p-4">
                <div className="text-[1.05rem] text-slate-500">Net profit after deductions</div>
                <div className="mt-2 text-[1.7rem] font-black text-emerald-700">
                  {formatRs(monthlyProfit.toFixed(2))}
                </div>
                <div className="mt-1 text-sm text-slate-500">
                  Approximately {formatRs(annualProfit.toFixed(0))} a year
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-6">
              <div className="text-[1.9rem] font-black tracking-[-0.04em] text-slate-950">
                Earnings breakdown
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="metric-tile p-4">
                  <div className="text-[1.05rem] text-slate-500">Platform commission</div>
                  <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                    {formatRs(monthlyCommission.toFixed(2))}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">15% of earnings</div>
                </div>
                <div className="metric-tile p-4">
                  <div className="text-[1.05rem] text-slate-500">Break-even period</div>
                  <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                    {breakEvenMonths !== null
                      ? `${breakEvenMonths.toFixed(1)} months`
                      : "Not reached"}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">On charger price</div>
                </div>
                <div className="metric-tile p-4">
                  <div className="text-[1.05rem] text-slate-500">Power cost</div>
                  <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                    {formatRs(monthlyPowerCost.toFixed(2))}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">Per month</div>
                </div>
                <div className="metric-tile p-4">
                  <div className="text-[1.05rem] text-slate-500">Net margin per kWh</div>
                  <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                    {formatRs(netMarginPerKwh.toFixed(1))}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">After power and 15% commission</div>
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="text-[1.9rem] font-black tracking-[-0.04em] text-slate-950">
                When traffic changes
              </div>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="metric-tile p-4">
                  <div className="text-[1.05rem] text-slate-500">
                    Quiet · {quietVehicles} vehicles/day
                  </div>
                  <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                    {formatRs(estimateForVehicles(quietVehicles).toFixed(0))}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">net profit per month</div>
                </div>
                <div className="metric-tile p-4">
                  <div className="text-[1.05rem] text-slate-500">
                    Busy · {busyVehicles} vehicles/day
                  </div>
                  <div className="mt-2 text-[1.7rem] font-black text-slate-950">
                    {formatRs(estimateForVehicles(busyVehicles).toFixed(0))}
                  </div>
                  <div className="mt-1 text-sm text-slate-500">net profit per month</div>
                </div>
              </div>
            </div>

            <p className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              Illustrative estimate only—not an investment offer, forecast, or guarantee. No
              investment or payment can be made through this website.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InvestmentCalculator;
