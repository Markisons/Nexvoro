(function () {
  const NS = "http://www.w3.org/2000/svg";

  const configs = {
    enquiries: {
      labelAt: (index) => `Day ${index + 1}`,
      labels: { 0: "1", 4: "5", 9: "10", 14: "15", 19: "20", 24: "25", 29: "30" },
      labelIndices: [0, 4, 9, 14, 19, 24, 29],
      series: [
        {
          name: "Enquiries",
          color: "var(--accent)",
          values: [4, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 15, 14, 17, 16, 19, 18, 21, 20, 22, 21, 24, 23, 26, 25, 28, 27, 29, 28, 31],
        },
        {
          name: "Site visits",
          color: "var(--mint)",
          values: [18, 22, 20, 26, 24, 30, 28, 34, 32, 38, 36, 42, 39, 45, 43, 50, 47, 54, 51, 58, 55, 62, 59, 66, 63, 70, 68, 74, 71, 78],
        },
      ],
    },
    spend: {
      labelAt: (index) => `Week ${index + 1}`,
      labels: { 0: "W1", 1: "W2", 2: "W3", 3: "W4", 4: "W5", 5: "W6", 6: "W7", 7: "W8", 8: "Next" },
      labelIndices: [0, 2, 4, 6, 8],
      yFormat: (value) => `€${Math.round(value / 100) * 100}`,
      projection: { target: 1500 },
      series: [
        {
          name: "Ad spend",
          color: "var(--accent)",
          values: [820, 940, 890, 1080, 1020, 1180, 1240, 1310, 1420],
          dashedFrom: 7,
          format: (value) => `€${Math.round(value).toLocaleString("en-US")}`,
        },
      ],
    },
    homeTrend: {
      labelAt: (index) => `Day ${index + 1}`,
      labels: { 0: "1", 4: "5", 9: "10", 14: "15", 19: "20", 24: "25", 29: "30" },
      labelIndices: [0, 4, 9, 14, 19, 24, 29],
      series: [
        {
          name: "Enquiries",
          color: "var(--accent)",
          values: [4, 6, 5, 8, 7, 10, 9, 12, 11, 14, 13, 15, 14, 17, 16, 19, 18, 21, 20, 22, 21, 24, 23, 26, 25, 28, 27, 29, 28, 31],
        },
      ],
    },
    sparkEnquiries: {
      compact: true,
      series: [{ name: "Enquiries", color: "var(--accent)", values: [8, 11, 9, 14, 12, 17, 15, 20, 18, 24, 22, 28, 26, 31] }],
    },
    sparkVisits: {
      compact: true,
      series: [{ name: "Site visits", color: "var(--mint)", values: [20, 26, 24, 32, 29, 38, 35, 44, 41, 52, 49, 60, 57, 68] }],
    },
    sparkSpend: {
      compact: true,
      series: [{ name: "Ad spend", color: "var(--accent)", values: [820, 900, 870, 1020, 980, 1140, 1090, 1240, 1200, 1360, 1310, 1480, 1440, 1590] }],
    },
    sparkRate: {
      compact: true,
      series: [{ name: "Enquiry rate", color: "var(--mint)", values: [2.1, 2.3, 2.2, 2.5, 2.4, 2.7, 2.6, 2.9, 2.8, 3.0, 2.9, 3.1, 3.0, 3.2] }],
    },
  };

  const make = (name, attrs, text) => {
    const node = document.createElementNS(NS, name);
    Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const smoothPath = (points) => {
    if (!points.length) return "";
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i += 1) {
      const current = points[i];
      const next = points[i + 1];
      const middle = (current.x + next.x) / 2;
      path += ` C ${middle} ${current.y}, ${middle} ${next.y}, ${next.x} ${next.y}`;
    }
    return path;
  };

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const render = (container, sourceConfig, instanceId) => {
    // Clone per chart so repeated charts never share mutable gradient ids.
    const config = { ...sourceConfig, series: sourceConfig.series.map((series) => ({ ...series })) };
    const compact = Boolean(config.compact);
    const bounds = container.getBoundingClientRect();
    const minWidth = compact ? 200 : 320;
    const maxWidth = compact ? 640 : 1000;
    const width = Math.max(minWidth, Math.min(maxWidth, Math.round(bounds.width) || minWidth));
    const aspect = bounds.width && bounds.height ? bounds.height / bounds.width : 240 / 640;
    const height = Math.max(compact ? 40 : 90, Math.round(width * aspect));
    const pad = compact
      ? { top: 8, right: 8, bottom: 8, left: 8 }
      : { top: 16, right: 16, bottom: 30, left: 42 };
    const plotWidth = width - pad.left - pad.right;
    const plotHeight = height - pad.top - pad.bottom;
    const baseline = pad.top + plotHeight;
    const maxValue = Math.max(
      ...config.series.flatMap((series) => series.values),
      config.projection ? config.projection.target : 0
    ) * 1.08;
    const count = config.series[0].values.length;
    const x = (index) => pad.left + (index / Math.max(count - 1, 1)) * plotWidth;
    const y = (value) => baseline - (value / maxValue) * plotHeight;

    const svg = make("svg", {
      viewBox: `0 0 ${width} ${height}`,
      preserveAspectRatio: "none",
      role: "img",
      "aria-label": config.series.map((s) => s.name).join(" and ") + " over time",
    });

    const defs = make("defs");
    config.series.forEach((series, index) => {
      const gradientId = `nexvoro-grad-${instanceId}-${index}`;
      const gradient = make("linearGradient", { id: gradientId, x1: "0", y1: "0", x2: "0", y2: "1" });
      gradient.appendChild(make("stop", { offset: "0%", style: `stop-color: ${series.color}; stop-opacity: .34;` }));
      gradient.appendChild(make("stop", { offset: "100%", style: `stop-color: ${series.color}; stop-opacity: 0;` }));
      defs.appendChild(gradient);
      series._gradientId = gradientId;
    });
    svg.appendChild(defs);

    if (!compact) {
      const grid = make("g", { class: "chart-grid" });
      for (let i = 0; i <= 4; i += 1) {
        const lineY = pad.top + (i / 4) * plotHeight;
        grid.appendChild(make("line", {
          x1: pad.left, x2: width - pad.right, y1: lineY, y2: lineY,
          class: "chart-grid-line", "vector-effect": "non-scaling-stroke",
        }));
        const value = maxValue * (1 - i / 4);
        grid.appendChild(make("text", {
          x: pad.left - 8, y: lineY + 4, "text-anchor": "end", class: "chart-axis-label",
        }, config.yFormat ? config.yFormat(value) : String(Math.round(value))));
      }
      svg.appendChild(grid);
    }

    if (config.projection) {
      const goalY = y(config.projection.target);
      svg.appendChild(make("line", {
        x1: pad.left, x2: width - pad.right, y1: goalY, y2: goalY,
        class: "chart-goal-line", "vector-effect": "non-scaling-stroke",
      }));
      svg.appendChild(make("text", {
        x: width - pad.right, y: goalY - 8, "text-anchor": "end", class: "chart-goal-label",
      }, `Target ${config.yFormat ? config.yFormat(config.projection.target) : config.projection.target}`));
    }

    const lineNodes = [];
    const markerNodes = [];
    const hover = make("g", { class: "chart-hover", visibility: "hidden" });
    const guide = make("line", {
      class: "chart-guide", y1: pad.top, y2: baseline, "vector-effect": "non-scaling-stroke",
    });
    hover.appendChild(guide);

    config.series.forEach((series, index) => {
      const points = series.values.map((value, pointIndex) => ({ x: x(pointIndex), y: y(value) }));
      const line = smoothPath(points);
      const area = make("path", {
        d: `${line} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`,
        class: "chart-area", fill: `url(#${series._gradientId})`,
      });
      svg.appendChild(area);

      const solidPoints = series.dashedFrom !== undefined ? points.slice(0, series.dashedFrom + 1) : points;
      const tailPoints = series.dashedFrom !== undefined ? points.slice(series.dashedFrom) : [];
      const lineNode = make("path", {
        d: smoothPath(solidPoints),
        class: `chart-line chart-line-${index}`,
        style: `stroke: ${series.color};`,
        "vector-effect": "non-scaling-stroke",
      });
      svg.appendChild(lineNode);
      lineNodes.push(lineNode);

      if (tailPoints.length > 1) {
        svg.appendChild(make("path", {
          d: smoothPath(tailPoints),
          class: `chart-line chart-tail chart-line-${index}`,
          style: `stroke: ${series.color};`,
          "vector-effect": "non-scaling-stroke",
        }));
      }

      const marker = make("circle", {
        r: 5,
        class: `chart-marker chart-marker-${index}`,
        style: `stroke: ${series.color};`,
        "vector-effect": "non-scaling-stroke",
      });
      hover.appendChild(marker);
      markerNodes.push({ marker, series });
    });
    svg.appendChild(hover);

    if (!compact) {
      const axis = make("g", { class: "chart-axis" });
      (config.labelIndices || []).forEach((index) => {
        if (config.labels && config.labels[index] !== undefined) {
          axis.appendChild(make("text", {
            x: x(index), y: height - 8, "text-anchor": "middle", class: "chart-axis-label",
          }, config.labels[index]));
        }
      });
      svg.appendChild(axis);
    }

    container.appendChild(svg);

    const tooltip = document.createElement("div");
    tooltip.className = "chart-tooltip";
    tooltip.hidden = true;
    container.appendChild(tooltip);

    const listeners = [];
    if (!compact) {
      const showAt = (event) => {
        const bounds = container.getBoundingClientRect();
        const relative = (event.clientX - bounds.left) / bounds.width;
        const svgX = relative * width;
        const index = Math.max(0, Math.min(count - 1, Math.round(((svgX - pad.left) / plotWidth) * (count - 1))));
        const pointX = x(index);
        guide.setAttribute("x1", pointX);
        guide.setAttribute("x2", pointX);
        markerNodes.forEach(({ marker, series }) => {
          marker.setAttribute("cx", pointX);
          marker.setAttribute("cy", y(series.values[index]));
        });
        hover.setAttribute("visibility", "visible");
        const label = (config.labels && config.labels[index]) ||
          (config.labelAt ? config.labelAt(index) : `Point ${index + 1}`);
        tooltip.innerHTML = `<strong>${label}</strong>` + config.series.map((series) => {
          const value = series.format ? series.format(series.values[index]) : Math.round(series.values[index]);
          return `<span>${series.name}: <b>${value}</b></span>`;
        }).join("");
        tooltip.style.left = `${(pointX / width) * 100}%`;
        tooltip.style.top = `${(Math.min(...config.series.map((series) => y(series.values[index]))) / height) * 100}%`;
        tooltip.hidden = false;
      };
      const onEnter = () => hover.setAttribute("visibility", "visible");
      const onLeave = () => {
        hover.setAttribute("visibility", "hidden");
        tooltip.hidden = true;
      };
      container.addEventListener("pointerenter", onEnter);
      container.addEventListener("pointermove", showAt);
      container.addEventListener("pointerleave", onLeave);
      listeners.push(
        ["pointerenter", onEnter],
        ["pointermove", showAt],
        ["pointerleave", onLeave]
      );
    }
    container._nexvoroCleanup = () => {
      listeners.forEach(([type, handler]) => container.removeEventListener(type, handler));
      if (container._nexvoroObserver) container._nexvoroObserver.disconnect();
    };

    const animate = () => {
      if (container.dataset.animated) return;
      container.dataset.animated = "true";
      if (!reduceMotion) {
        lineNodes.forEach((lineNode, index) => {
          const length = lineNode.getTotalLength();
          lineNode.style.setProperty("--dash-len", String(length));
          lineNode.style.animationDelay = `${index * 0.12}s`;
        });
      }
      container.classList.add("is-visible");
    };

    container._nexvoroAnimate = animate;
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate();
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      observer.observe(container);
      container._nexvoroObserver = observer;
    }
    pending.add(container);
  };

  const pending = new Set();
  let checkQueued = false;
  const checkPending = () => {
    checkQueued = false;
    pending.forEach((container) => {
      const rect = container.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
        pending.delete(container);
        container._nexvoroAnimate();
      }
    });
  };
  const queueCheck = () => {
    if (!checkQueued) {
      checkQueued = true;
      requestAnimationFrame(checkPending);
    }
  };

  const chartContainers = Array.from(document.querySelectorAll("[data-chart]"));

  const renderAll = () => {
    chartContainers.forEach((container) => {
      if (container._nexvoroCleanup) container._nexvoroCleanup();
      container.innerHTML = "";
      delete container.dataset.animated;
      container.classList.remove("is-visible");
    });
    pending.clear();
    let instance = 0;
    chartContainers.forEach((container) => {
      const config = configs[container.dataset.chart];
      if (config) {
        instance += 1;
        render(container, config, instance);
      }
    });
    checkPending();
  };

  renderAll();

  let resizeQueued = false;
  window.addEventListener("resize", () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(() => {
      resizeQueued = false;
      renderAll();
    });
  }, { passive: true });
  window.addEventListener("scroll", queueCheck, { passive: true });
})();
