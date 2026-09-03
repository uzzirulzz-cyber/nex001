#!/usr/bin/env bash
# Rewrite UUID commit messages into meaningful ones for the GitHub push.
# Only messages change; trees, authors, and dates are preserved.
set -euo pipefail
cd /home/z/my-project

export FILTER_BRANCH_SQUELCH_WARNING=1

git filter-branch -f --msg-filter '
first=$(head -n 1)
case "$first" in
  05ed79ab-*)
    printf "feat: redesign theme and view structure — violet glassmorphism design system\n\n- Migrate design tokens to reference palette: violet primary (#6C5CE7), lavender active, mint/coral semantics\n- Solid card surfaces with hairline borders, pill buttons, segmented controls, icon halos\n- Dashboard: gradient balance numbers, income/outcome cards, feature grid, promo hero with 3D coin illustration, top movers\n- Statistics: glowing KPI cards, pill segmented control, violet gradient bars\n- Shell: frosted mobile bottom nav with floating glowing Trade button; gradient active sidebar pill\n- Base architecture (routes, stores, services, demo-mode safety) unchanged"
    ;;
  acab7b51-*)
    printf "feat: build BLOCKEXCHANGE.BUZZ crypto exchange app (DEMO mode)\n\n- Auth: split-screen login/register with validation, password strength meter, demo hint\n- Views: dashboard, markets, trade, wallet, statistics, transactions, profile, security, notifications, settings, support\n- Custom SVG candlestick/area/line charts with volume and crosshair; order book with depth bars\n- Zustand stores + simulated service layer (src/services/api.ts) + deterministic demo data engine\n- Responsive shell: collapsible desktop sidebar, mobile bottom nav with floating Trade button\n- All balances, orders and transactions are labeled DEMO/SAMPLE — no real funds"
    ;;
  *)
    printf "%s" "$first"
    ;;
esac
' -- main

echo "=== Rewritten history ==="
git log --format="%h %an %ad %s" --date=short
