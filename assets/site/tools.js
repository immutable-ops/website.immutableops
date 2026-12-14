(() => {
  const search = document.querySelector("#tool-search");
  if (search) {
    const cards = [...document.querySelectorAll("[data-group]")];
    const filters = [...document.querySelectorAll("[data-filter]")];
    let group = "All";
    function refresh() {
      const phrase = search.value.trim().toLowerCase();
      for (const btn of filters)
        btn.setAttribute("aria-pressed", btn.dataset.filter === group);
      for (const card of cards)
        card.hidden =
          (group !== "All" && card.dataset.group !== group) ||
          !card.textContent.toLowerCase().includes(phrase);
      const count = cards.filter((c) => !c.hidden).length;
      document.querySelector("#match-count").textContent = count
        ? count + " of " + cards.length + " tools"
        : "No matches. Try another term or clear your filters.";
    }
    filters.forEach(
      (btn) =>
        (btn.onclick = () => {
          group = btn.dataset.filter;
          refresh();
        }),
    );
    search.oninput = refresh;
    document.querySelector("#clear-search").onclick = () => {
      group = "All";
      search.value = "";
      refresh();
      search.focus();
    };
    refresh();
  }
  const form = document.querySelector("#tool-form");
  if (!form) return;
  const id = form.dataset.tool;
  const inputs = [...form.querySelectorAll("[name]")];
  const names = inputs.map(
    (el) => el.labels[0].querySelector("span").textContent,
  );
  const result = document.querySelector("#result");
  const download = document.querySelector("#download");
  const error = document.querySelector("#tool-error");
  const isRegister = form.dataset.kind === "Registers";
  const registerRows = document.querySelector("#register-rows");
  const rows = [];
  const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 6 });
  const money = (unit, n) =>
    unit +
    " " +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  const duration = (minutes) => {
    const ms = Math.round(minutes * 60000);
    return (
      Math.floor(ms / 3600000) +
      "h " +
      (Math.floor(ms / 60000) % 60) +
      "m " +
      fmt((ms % 60000) / 1000) +
      "s"
    );
  };
  function cron([frequency, minute, hour, day, date]) {
    const weekday = inputs[3].selectedIndex + 1;
    const interval = frequency.startsWith("Every")
      ? Number(frequency.split(" ")[1])
      : 0;
    const hourly = frequency === "Hourly";
    const weekly = frequency === "Weekly";
    const monthly = frequency === "Monthly";
    const weekdays = frequency === "Weekdays";
    const expression = [
      interval ? "*/" + interval : minute,
      interval || hourly ? "*" : hour,
      monthly ? date : "*",
      "*",
      weekly ? weekday % 7 : weekdays ? "1-5" : "*",
    ].join(" ");
    const now = new Date();
    const next = new Date(now);
    next.setUTCSeconds(0, 0);
    if (interval)
      next.setUTCMinutes(
        next.getUTCMinutes() + interval - (next.getUTCMinutes() % interval),
      );
    else if (hourly)
      next.setUTCMinutes(minute + (minute <= now.getUTCMinutes() ? 60 : 0));
    else next.setUTCHours(hour, minute);
    const runs = [];
    for (let i = 0; i < 400 && runs.length < 5; i++) {
      const d = next.getUTCDay();
      if (
        next > now &&
        (!weekly || d === weekday % 7) &&
        (!monthly || next.getUTCDate() === date) &&
        (!weekdays || (d > 0 && d < 6))
      )
        runs.push(next.toISOString().slice(0, 16).replace("T", " ") + " UTC");
      next.setUTCMinutes(
        next.getUTCMinutes() + (interval || (hourly ? 60 : 1440)),
      );
    }
    return [
      ["Cron expression", expression],
      ["Next five runs", runs.join("\n")],
    ];
  }
  const calculate = {
    sla: ([target, days, used]) => {
      const total = days * 1440;
      if (used > total) throw Error("Downtime exceeds the measurement period.");
      const allowed = (total * (100 - target)) / 100;
      const left = Math.round((allowed - used) * 60000) / 60000;
      return [
        ["Downtime budget", duration(allowed)],
        [
          left < 0 ? "Over budget" : "Budget remaining",
          duration(Math.abs(left)),
        ],
        [
          "Availability if no further downtime",
          fmt((1 - used / total) * 100) + "%",
        ],
      ];
    },
    downtime: ([unit, min, lost, people, rate, extra]) => [
      [
        "Estimated cost",
        money(unit, ((lost + people * rate) * min) / 60 + extra),
      ],
      ["Revenue lost", money(unit, (lost * min) / 60)],
      ["Idle staff time", money(unit, (people * rate * min) / 60)],
      ["Recovery", money(unit, extra)],
    ],
    recovery: ([rto, rpo, time, gap]) => {
      const compare = (actual, target) =>
        actual > target
          ? "Missed by " + duration(actual - target)
          : "Met with " + duration(target - actual) + " to spare";
      return [
        [
          "Recovery objectives met",
          Number(time <= rto) + Number(gap <= rpo) + " of 2",
        ],
        ["Recovery time", compare(time, rto)],
        ["Data loss window", compare(gap, rpo)],
      ];
    },
    kubernetes: ([pods, cpu, ram, cores, mem, limit, spare]) => {
      const fit = Math.min(
        Math.floor((cores * 1000) / cpu),
        Math.floor(mem / ram),
        limit,
      );
      if (fit < 1)
        throw Error(
          "One pod exceeds the allocatable resources of a node. Adjust CPU or memory.",
        );
      const active = Math.ceil(pods / fit);
      return [
        ["Total nodes", fmt(active + spare)],
        ["Active nodes", fmt(active)],
        ["Pods per active node (maximum)", fmt(fit)],
        [
          "Total pod requests",
          fmt((pods * cpu) / 1000) +
            " cores · " +
            fmt((pods * ram) / 1024) +
            " GiB",
        ],
      ];
    },
    "cloud-cost": ([unit, count, hours, rate, gb, storage, traffic, out]) => {
      const compute = count * hours * rate,
        total = compute + gb * storage + traffic * out;
      return [
        ["Monthly estimate", money(unit, total)],
        ["Compute", money(unit, compute)],
        ["Storage", money(unit, gb * storage)],
        ["Traffic", money(unit, traffic * out)],
        ["12 months at this rate", money(unit, total * 12)],
      ];
    },
    capacity: ([installed, usage, growth, months, headroom]) => {
      const forecast = usage * (1 + growth / 100) ** months;
      const exact = forecast / (1 - headroom / 100);
      const required = Math.ceil(exact - Number.EPSILON * exact);
      const crossing = Array.from({ length: months + 1 }, (_, i) => i).find(
        (i) =>
          usage * (1 + growth / 100) ** i >
          installed * (1 - headroom / 100) + 1e-9,
      );
      return [
        ["Required capacity", fmt(required) + " units"],
        ["Forecast demand", fmt(forecast)],
        ["Additional capacity", fmt(Math.max(0, required - installed))],
        [
          "First month below target headroom",
          crossing === undefined
            ? "Outside forecast"
            : crossing
              ? "Month " + crossing
              : "Already below target",
        ],
      ];
    },
    "ai-roi": ([unit, hours, rate, share, cost, setup]) => {
      const gross = (hours * rate * share) / 100,
        total = setup + 12 * cost,
        net = gross * 12 - total;
      return [
        [
          "First-year ROI",
          total ? fmt((net / total) * 100) + "%" : "Undefined at zero cost",
        ],
        ["First-year net benefit", money(unit, net)],
        ["First-year cost", money(unit, total)],
        [
          "Break-even",
          gross < cost
            ? "No payback"
            : !setup
              ? "Immediate"
              : gross === cost
                ? "No payback"
                : fmt(setup / (gross - cost)) + " months",
        ],
      ];
    },
    compare: ([unit, months, a, b, c, d]) => {
      const left = a + months * b,
        right = c + months * d;
      return [
        [
          "Lower total cost",
          Math.abs(left - right) < 0.005
            ? "Equal cost"
            : left < right
              ? "Option A"
              : "Option B",
        ],
        ["Option A", money(unit, left)],
        ["Option B", money(unit, right)],
        ["Difference", money(unit, Math.abs(right - left))],
      ];
    },
    risk: ([risk, l, i, owner, plan]) => {
      const score = l * i;
      return [
        [
          "Risk rating",
          score +
            "/25 · " +
            (score < 5
              ? "Low"
              : score < 10
                ? "Moderate"
                : score < 17
                  ? "High"
                  : "Critical"),
        ],
        ["Risk", risk],
        ["Owner", owner],
        ["Treatment", plan],
      ];
    },
    cron,
  };
  function invalidate() {
    error.textContent = "";
    if (download.hasAttribute("href")) URL.revokeObjectURL(download.href);
    download.removeAttribute("href");
    download.hidden = true;
    result.replaceChildren();
    registerRows.replaceChildren();
  }
  function save(body, extension) {
    download.href = URL.createObjectURL(
      new Blob([body], {
        type:
          extension === "csv"
            ? "text/csv;charset=utf-8"
            : "text/plain;charset=utf-8",
      }),
    );
    download.download = "ImmutableOps-" + id + "." + extension;
    download.hidden = false;
  }
  function show(items) {
    for (const [label, value] of items) {
      const term = document.createElement("dt"),
        definition = document.createElement("dd");
      term.textContent = label;
      definition.textContent = value;
      result.append(term, definition);
    }
  }
  function csv(value) {
    let cell = String(value);
    if (/^\s*[=+@-]/.test(cell)) cell = "'" + cell;
    return '"' + cell.replaceAll('"', '""') + '"';
  }
  function register() {
    invalidate();
    if (!rows.length) return;
    show([["Entries", String(rows.length)]]);
    rows.forEach((row, index) => {
      const panel = document.createElement("details");
      const title = document.createElement("summary");
      title.textContent = row[0];
      const body = document.createElement("p");
      body.textContent = row
        .slice(1)
        .map((v, i) => names[i + 1] + ": " + v)
        .join("\n");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Remove entry";
      remove.onclick = () => {
        rows.splice(index, 1);
        register();
      };
      panel.append(title, body, remove);
      registerRows.append(panel);
    });
    save(
      [names, ...rows].map((row) => row.map(csv).join(",")).join("\r\n"),
      "csv",
    );
  }
  function scheduleFields() {
    if (id !== "cron") return;
    const freq = inputs[0].value;
    inputs.forEach((el, i) => {
      el.disabled = !![
        false,
        freq.startsWith("Every"),
        freq.startsWith("Every") || freq === "Hourly",
        freq !== "Weekly",
        freq !== "Monthly",
      ][i];
      el.labels[0].hidden = el.disabled;
    });
  }
  function run(event) {
    event?.preventDefault();
    if (!isRegister) invalidate();
    error.textContent = "";
    try {
      const values = inputs.map((el, i) => {
        if (el.disabled) return null;
        const v = el.value.trim();
        if (!v) throw Error("Please complete " + names[i] + ".");
        return el.type === "number" ? Number(v) : v;
      });
      if (isRegister) {
        if (
          rows.some((row) => row[0].toLowerCase() === values[0].toLowerCase())
        )
          throw Error("This entry already exists. Choose a unique name or ID.");
        rows.push(values);
        form.reset();
        register();
        inputs[0].focus();
        return;
      }
      const entries = names
        .map((name, i) => [name, values[i]])
        .filter(([, value]) => value !== null);
      const items = calculate[id] ? calculate[id](values) : entries;
      if (id === "incident") {
        const minutes =
          (Date.parse(values[3] + "Z") - Date.parse(values[2] + "Z")) / 60000;
        if (minutes < 0 || !Number.isFinite(minutes))
          throw Error("Restoration must be at or after the start time.");
        items.unshift(["Incident duration", duration(minutes)]);
      }
      if (id === "dr-plan")
        items.push(
          [
            "Before activation",
            "Confirm authority, isolate conflicting writes and record the start time.",
          ],
          [
            "Before resuming traffic",
            "Check access, test critical journeys and reconcile data. Record actual RTO and RPO.",
          ],
          [
            "After recovery",
            "Record sign-off, outstanding actions and the next rehearsal date.",
          ],
        );
      show(items);
      const report = [
        document.querySelector("h1").textContent,
        "ImmutableOps · " + new Date().toISOString(),
        "",
        ...items.map(([k, v]) => k + ": " + v),
        ...(calculate[id]
          ? ["", "Inputs", ...entries.map(([k, v]) => k + ": " + v)]
          : []),
        "",
        document.querySelector(".assumption").textContent,
      ];
      save(report.join("\n"), "txt");
      if (event && matchMedia("(max-width:800px)").matches) result.focus();
    } catch (e) {
      error.textContent = e.message;
    }
  }
  form.oninput = () => {
    scheduleFields();
    error.textContent = "";
    if (!isRegister) invalidate();
  };
  form.onreset = () => {
    if (!isRegister) {
      invalidate();
      queueMicrotask(scheduleFields);
    }
  };
  form.onsubmit = run;
  form.inert = false;
  scheduleFields();
  if (calculate[id] && id !== "risk") run();
})();
