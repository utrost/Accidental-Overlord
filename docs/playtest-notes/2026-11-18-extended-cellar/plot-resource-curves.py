#!/usr/bin/env python3
"""Plot the retained legal-run CSV; requires matplotlib, not the game build."""
import csv
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
matplotlib.rcParams['svg.hashsalt'] = 'extended-cellar-117c0b7'
import matplotlib.pyplot as plt

root = Path(__file__).parent
with (root / 'resource-curves.csv').open() as stream:
    rows = list(csv.DictReader(stream))
labels = ['No expansion · supported', 'East sector · traps', 'South sector · guards', 'Both sectors · loss control']
colors = ['#0072B2', '#009E73', '#E69F00', '#CC3311']
fig, axes = plt.subplots(2, 2, figsize=(10, 7), sharex=True)
for index, (key, label) in enumerate([('loot', 'Loot'), ('materials', 'Materials'), ('rumor', 'Rumor'), ('heartHp', 'Box HP')]):
    axis = axes.flat[index]
    for case, (name, color) in enumerate(zip(labels, colors)):
        case_rows = [row for row in rows if int(row['case']) == case]
        axis.plot([int(row['wave']) for row in case_rows], [int(row[key]) for row in case_rows], label=name, color=color, linestyle='--' if case == 3 else '-', linewidth=1.8)
    axis.set_ylabel(label)
    axis.set_xlim(0, 200)
    axis.set_ylim(bottom=0)
    axis.grid(alpha=.2)
    axis.spines[['top', 'right']].set_visible(False)
    if index > 1:
        axis.set_xlabel('Completed raid attempt')
axes.flat[3].annotate('Loss at 100\n99 raids held', (100, 0), xytext=(115, 6), arrowprops={'arrowstyle': '->', 'color': colors[3]}, color=colors[3])
fig.suptitle('Legal extended survival: resources, pressure and outcomes\n117c0b7 · exact preparation waits · restored traces match uninterrupted runs', fontsize=12)
handles, names = axes.flat[0].get_legend_handles_labels()
fig.legend(handles, names, loc='lower center', bbox_to_anchor=(.5, .01), ncol=2, frameon=False)
fig.tight_layout(rect=(0, .11, 1, .92))
fig.savefig(root / 'resource-curves.svg', metadata={'Date': None})
svg = root / 'resource-curves.svg'
svg.write_text(''.join(line.rstrip() + '\n' for line in svg.read_text().splitlines()))
fig.savefig(root / 'resource-curves.png', dpi=150, metadata={'Software': 'matplotlib'})
plt.close(fig)
