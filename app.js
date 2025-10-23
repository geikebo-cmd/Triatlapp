const form = document.getElementById('training-form');
const result = document.getElementById('plan-result');

const levelLabels = {
  beginner: 'nybegynner',
  intermediate: 'erfaren',
  advanced: 'avansert'
};

const energyLabels = {
  low: 'roligere',
  medium: 'stødig',
  high: 'fartsfylt'
};

const focusLabels = {
  endurance: 'Utholdenhet',
  tempo: 'Tempo/terskel',
  technique: 'Teknikk og effektivitet',
  recovery: 'Restitusjon'
};

const intensityTone = {
  low: 'rolig',
  medium: 'moderat',
  high: 'intensiv'
};

const levelFactor = {
  beginner: 0.9,
  intermediate: 1,
  advanced: 1.15
};

const energyFactor = {
  low: 0.8,
  medium: 1,
  high: 1.1
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const data = {
    level: formData.get('level') || 'intermediate',
    energy: formData.get('energy') || 'medium',
    time: Number(formData.get('time') || 45),
    focus: formData.get('focus') || 'endurance',
    swim: formData.get('swim') === 'yes',
    bike: formData.get('bike') === 'yes',
    run: formData.get('run') === 'yes',
    gym: formData.get('gym') === 'yes',
    goal: (formData.get('goal') || '').trim()
  };

  const plan = buildPlan(data);
  result.innerHTML = plan;
  result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

function buildPlan(data) {
  const chosenSports = [];
  if (data.swim) chosenSports.push('swim');
  if (data.bike) chosenSports.push('bike');
  if (data.run) chosenSports.push('run');
  if (data.gym) chosenSports.push('gym');

  if (!chosenSports.length) {
    chosenSports.push('noEquipment');
  }

  const totalSessions = chosenSports.length;
  const adjustedTime = Math.round(data.time * levelFactor[data.level] * energyFactor[data.energy]);
  const timePerSession = Math.max(20, Math.round(adjustedTime / totalSessions));

  const header = createSummary(data, chosenSports.length > 1, adjustedTime);
  const sessions = chosenSports
    .map((sport) => createSessionBlock(sport, timePerSession, data))
    .join('');

  const extraTips = createExtraTips(data, chosenSports);

  return `${header}${sessions}${extraTips}`;
}

function createSummary(data, multiSession, adjustedTime) {
  const intensityWord = intensityTone[data.energy];
  const focus = focusLabels[data.focus];
  const goalText = data.goal ? `<p class="goal">Mål: <span class="highlight">${escapeHtml(data.goal)}</span>. Økten legger til rette for progresjon mot dette.</p>` : '';
  const multiText = multiSession ? 'Vi fordeler økten i flere bolker slik at du får kvalitet i hver del.' : 'Vi fokuserer på én hovedøkt i dag for best mulig kvalitet.';

  return `
    <div class="badge">Fokus: ${focus}</div>
    <p>Som ${levelLabels[data.level]} utøver med ${energyLabels[data.energy]} dagsform anbefaler vi en ${intensityWord} økt på omtrent ${adjustedTime} minutter totalt. ${multiText}</p>
    ${goalText}
  `;
}

function createSessionBlock(sport, minutes, data) {
  const durations = splitDurations(minutes);
  let title = '';
  let description = '';
  let warmup = '';
  let mainSet = '';
  let cooldown = '';

  switch (sport) {
    case 'swim':
      title = 'Svømming';
      description = swimDescription(data);
      warmup = `${durations.warmup} min rolig svømming med 4 × 25 m teknikkdrill (for eksempel catch-up og enarmet crawl).`;
      mainSet = swimMainSet(durations.main, data);
      cooldown = `${durations.cooldown} min rolig svømming med fokus på lange tak og lav puls.`;
      break;
    case 'bike':
      title = 'Sykling';
      description = bikeDescription(data);
      warmup = `${durations.warmup} min rolig trilling med gradvis økende kadens og 3 × 30 sek lette spurter.`;
      mainSet = bikeMainSet(durations.main, data);
      cooldown = `${durations.cooldown} min helt rolig trilling og lett beinsirkling.`;
      break;
    case 'run':
      title = 'Løping';
      description = runDescription(data);
      warmup = `${durations.warmup} min rolig jogg + dynamiske drilløvelser (høye kneløft, spark bak, skipping).`;
      mainSet = runMainSet(durations.main, data);
      cooldown = `${durations.cooldown} min rolig jogg/gange og lett tøying.`;
      break;
    case 'gym':
      title = 'Styrke & stabilitet';
      description = gymDescription(data);
      warmup = `${Math.max(8, Math.round(durations.warmup / 1.5))} min aktiveringsøvelser: 2 × 10 strake markløft med lett vekt, 2 × 10 luftknebøy, 2 × 30 sek planke.`;
      mainSet = gymMainSet(durations.main, data);
      cooldown = `${durations.cooldown} min mobilitet for hofte, ankel og skulder.`;
      break;
    default:
      title = 'Alternativ økt uten utstyr';
      description = noEquipmentDescription(data);
      warmup = `${Math.max(6, durations.warmup)} min lett mobilitet: 10 kroppshevinger, 10 knebøy, 10 utfall hver side × 2 runder.`;
      mainSet = noEquipmentMainSet(durations.main, data);
      cooldown = `${durations.cooldown} min rolig stretching (hofteåpner, bryst, hamstrings).`;
      break;
  }

  return `
    <article class="session">
      <h3>${title} – ca. ${minutes} min</h3>
      <p>${description}</p>
      <ul>
        <li><span class="highlight">Oppvarming:</span> ${warmup}</li>
        <li><span class="highlight">Hoveddel:</span> ${mainSet}</li>
        <li><span class="highlight">Nedtrapping:</span> ${cooldown}</li>
      </ul>
    </article>
  `;
}

function swimDescription(data) {
  if (data.focus === 'technique') {
    return 'Bygg bedre vannfølelse og effektivitet. Hold trykket lavt, men fokuser på presise tak.';
  }
  if (data.focus === 'recovery' || data.energy === 'low') {
    return 'La kroppen hente seg inn med rolig kontinuerlig svømming og teknikkfokus.';
  }
  if (data.focus === 'tempo') {
    return 'Jobb med terskelfart og fartskontroll for bedre svømming i konkurranse.';
  }
  return 'Styrk utholdenheten i vannet med jevn intensitet og korte kontrollert harde drag.';
}

function swimMainSet(mainMinutes, data) {
  const hard = data.energy === 'high';
  const block = Math.max(3, Math.round(mainMinutes / 6));
  switch (data.focus) {
    case 'tempo':
      return `${hard ? '5' : '4'} × ${Math.max(3, Math.round(mainMinutes / (hard ? 5 : 4)))} min terskel med 45 sek rolig bryst mellom dragene.`;
    case 'technique':
      return `${block} × 100 m teknikkserier: 25 m drill + 25 m hel svømming, etterfulgt av 50 m kontrollert crawl.`;
    case 'recovery':
      return `${mainMinutes} min kontinuerlig rolig svømming med paddles eller pull-buoy annenhver 200 m for avlastning.`;
    default:
      return `${Math.max(2, Math.round(mainMinutes / 10))} serier av 8 × 50 m i sone 3 med 20 sek pause. Hold teknikken stabil, siste 2 × 50 m i hver serie kan økes litt.`;
  }
}

function bikeDescription(data) {
  if (data.focus === 'recovery' || data.energy === 'low') {
    return 'Hold intensiteten lav og kjør en smidig trilleøkt for å riste løs beina.';
  }
  if (data.focus === 'technique') {
    return 'Fokuser på rund tråkk og jevn kadens gjennom kontrollerte bolker.';
  }
  if (data.focus === 'tempo') {
    return 'Jobb med terskel og høyere intensitet for å simulere konkurransefart.';
  }
  return 'Bygg sykkelutholdenheten med jevne, kontrollerte bolker.';
}

function bikeMainSet(mainMinutes, data) {
  const hard = data.energy === 'high';
  const focus = data.focus;
  if (focus === 'recovery' || data.energy === 'low') {
    return `${mainMinutes} min i sone 1–2. Hvert 10. min kan du legge inn 1 min lett kadensøkning for å få litt bevegelse.`;
  }
  if (focus === 'technique') {
    return `${Math.max(3, Math.round(mainMinutes / 8))} × 6 min kadensdrill: 2 min høy kadens (100–110) + 2 min normal + 2 min fokus på rund tråkk. 2 min rolig mellom bolkene.`;
  }
  if (focus === 'tempo') {
    return `${hard ? 5 : 4} × ${Math.max(4, Math.round(mainMinutes / (hard ? 5 : 4)))} min i sone 4 (95–100 % FTP) med ${hard ? 2 : 3} min rolig trilling mellom dragene.`;
  }
  return `${Math.max(3, Math.round(mainMinutes / 12))} × 10 min i sone 3 med 3 min rolig mellom. Siste drag kan økes til sone 4 hvis beina føles bra.`;
}

function runDescription(data) {
  if (data.focus === 'recovery' || data.energy === 'low') {
    return 'Rolig økt for å holde frekvensen oppe uten å slite deg ut.';
  }
  if (data.focus === 'technique') {
    return 'Bruk økten til å forbedre løpeteknikk, frekvens og posisjon.';
  }
  if (data.focus === 'tempo') {
    return 'Intensiv økt med fokus på terskel og løpsstyrke.';
  }
  return 'Solid utholdenhetsøkt med kontrollert tempo og fokus på stabil puls.';
}

function runMainSet(mainMinutes, data) {
  const focus = data.focus;
  const hard = data.energy === 'high';
  if (focus === 'recovery' || data.energy === 'low') {
    return `${mainMinutes} min rolig jogg i sone 1–2. Legg inn 4 × 20 sek strid for å aktivere muskulaturen.`;
  }
  if (focus === 'technique') {
    return `${Math.max(4, Math.round(mainMinutes / 6))} × 2 min frekvensløp (økt steg, 90+ steg per min) med 1 min gange. Avslutt med 4 × 60 m stigningsløp.`;
  }
  if (focus === 'tempo') {
    const repeats = hard ? 6 : 5;
    const repDuration = Math.max(3, Math.round(mainMinutes / repeats));
    return `${repeats} × ${repDuration} min i terskelfart (sone 4) med 2 min rolig jogg mellom dragene.`;
  }
  const sets = Math.max(3, Math.round(mainMinutes / 12));
  return `${sets} × 8 min i sone 3 med 2 min rolig jogg. Siste 2 min av hvert drag kan økes mot sone 4 hvis du har overskudd.`;
}

function gymDescription(data) {
  if (data.focus === 'recovery' || data.energy === 'low') {
    return 'Styrk kjernemuskulatur og mobilitet uten å dra på for mye belastning.';
  }
  return 'Bygg styrke og stabilitet i kjede som støtter svømming, sykling og løping.';
}

function gymMainSet(mainMinutes, data) {
  const rounds = Math.max(3, Math.round(mainMinutes / 10));
  if (data.focus === 'recovery' || data.energy === 'low') {
    return `${rounds} rolige runder: 10× kroppshevinger, 12× glute bridge, 10× sideplanke hver side (30 sek), 12× roing med strikk.`;
  }
  return `${rounds} runder sirkel: 10× knebøy med vekt, 12× utfall bakover hver side, 10× stående skulderpress, 45 sek planke med knedrag, 12× roing med manualer. 90 sek pause mellom rundene.`;
}

function noEquipmentDescription(data) {
  return data.focus === 'recovery' || data.energy === 'low'
    ? 'Aktiver hele kroppen med en kontrollert, lett sirkeløkt uten utstyr.'
    : 'Få opp pulsen og styrken med en effektiv økt kun ved hjelp av kroppsvekt.';
}

function noEquipmentMainSet(mainMinutes, data) {
  const rounds = Math.max(3, Math.round(mainMinutes / 8));
  if (data.focus === 'recovery' || data.energy === 'low') {
    return `${rounds} runder: 8× sakte push-ups (på knær ved behov), 10× dype knebøy, 12× ettbeins hoftehev per side, 30 sek sideplanke per side.`;
  }
  return `${rounds} runder med 40 sek arbeid / 20 sek pause: mountain climbers, knebøyhopp, utfall fremover, burpees light, planke med skuldertouch.`;
}

function splitDurations(totalMinutes) {
  let warmup = Math.max(8, Math.round(totalMinutes * 0.25));
  let cooldown = Math.max(5, Math.round(totalMinutes * 0.2));
  let main = Math.max(10, totalMinutes - warmup - cooldown);
  const diff = totalMinutes - (warmup + cooldown + main);
  main += diff;
  return { warmup, main, cooldown };
}

function createExtraTips(data, sports) {
  const tips = [];

  if (sports.includes('bike') && sports.includes('run')) {
    tips.push('Har du tid til litt ekstra? Legg inn en kort overgang (brick): 10 min lett løp rett etter syklingen for å venne beina til skiftet.');
  }

  if (data.energy === 'low') {
    tips.push('Prioriter søvn og ernæring etter økten, og vurder en lett mobilitetsøkt senere i dag.');
  } else if (data.energy === 'high') {
    tips.push('Husk å varme godt opp og kjøle ned – hard innsats krever ekstra fokus på restitusjon og ernæring.');
  } else {
    tips.push('Hold fokus på jevn intensitet og loggfør økten slik at du ser progresjonen mot målet ditt.');
  }

  if (data.goal) {
    tips.push('Planlegg ukens øvrige økter slik at du får minst én nøkkeløkt per disiplin frem mot målet ditt.');
  }

  return `
    <aside class="tips">
      <h4>Ekstra tips</h4>
      <ul>
        ${tips.map((tip) => `<li>${tip}</li>`).join('')}
      </ul>
    </aside>
  `;
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (char) => (
    ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    })[char]
  ));
}
