import DateRangePicker from './DateRangePicker';
import { METRICS } from '../../lib/format';

function FilterSidebar({ range, presets, bounds, onRangeChange, metric, onMetricChange, coverage, canReset, onReset }) {
    return (
        <aside className="filter-sidebar" aria-label="Filters">
            <div className="filter-sidebar-head">
                <h3>Filters</h3>
                {canReset && <button type="button" className="link-btn" onClick={onReset}>Reset</button>}
            </div>

            <div className="filter-group">
                <h4 className="filter-label">Dates</h4>
                <DateRangePicker value={range} presets={presets} bounds={bounds} onChange={onRangeChange} />
                <p className="filter-footnote">Sales data covers {coverage}.</p>
            </div>

            <fieldset className="filter-group">
                <legend className="filter-label">Chart shows</legend>
                {Object.entries(METRICS).map(([key, { label }]) => (
                    <label key={key} className="check-row">
                        <input
                            type="radio"
                            name="dashboard-metric"
                            value={key}
                            checked={metric === key}
                            onChange={() => onMetricChange(key)}
                        />
                        {label}
                    </label>
                ))}
            </fieldset>
        </aside>
    );
}

export default FilterSidebar;
