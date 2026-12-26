## Charts

Ten drawings and one frame, for monitors and reports. They live on console only, inside a `ChartCard`.

| The question | Use |
| --- | --- |
| How much, and which way is it going? | `Figure` |
| How did it change over time? | `LineChart` (`area` for one series) |
| Which one is the biggest? | `BarChart` |
| How often does each size happen? | `Histogram` |
| When, over two lists such as days and hours? | `Heatmap` |
| What ran when, and how did it end? | `Timeline` |
| What is the whole made of? | `ShareBar`, never a donut |
| How spread out is it, by name? | `BoxPlot` |
| When in the day? | `DayRing` |
| How did the ranking change? | `RaceChart` |

- **Names take `chart-1` to `chart-6`, in that order, and keep their colour** when a filter hides others. A seventh name joins "Other" (`chart-other`).
- **Amounts take the one-hue ramp** `chart-ramp-1` (least) to `chart-ramp-5` (most). Never a rainbow.
- **Good and bad take the signal colours**, with a word or a hatch, and no series ever does.
- One axis per chart; the scale starts at 0; missing data is a gap, never a 0.
- Lines are 2px, bars 16px with a rounded end, the grid is one step off the card (`chart-line`). Text stays in text colours.
- Every chart shows a note on hover and with the arrow keys, and turns into its numbers with one button.
- Nothing plays by itself: `RaceChart` waits for its button.
