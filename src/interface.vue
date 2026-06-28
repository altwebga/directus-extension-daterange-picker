<template>
  <DateRangePickerRoot
    v-model="rangeValue"
    :disabled="disabled"
    :number-of-months="showMonths"
    :week-starts-on="1"
    :locale="locale"
    granularity="day"
    @update:model-value="onUpdate"
  >
    <!-- Input field -->
    <DateRangePickerAnchor as-child>
      <DateRangePickerField v-slot="{ segments }" class="drp-field">
        <div class="drp-input-row" :class="{ 'drp-input-row-disabled': disabled }">
          <div class="drp-value">
            <span v-if="displayValue" class="drp-display-value">{{ displayValue }}</span>

            <template v-else>
              <template v-for="item in segments.start" :key="`start-${item.part}`">
                <DateRangePickerInput
                  :part="item.part"
                  type="start"
                  class="drp-seg"
                  :class="{ 'drp-literal': item.part === 'literal' }"
                >{{ item.value }}</DateRangePickerInput>
              </template>

              <span class="drp-between">—</span>

              <template v-for="item in segments.end" :key="`end-${item.part}`">
                <DateRangePickerInput
                  :part="item.part"
                  type="end"
                  class="drp-seg"
                  :class="{ 'drp-literal': item.part === 'literal' }"
                >{{ item.value }}</DateRangePickerInput>
              </template>
            </template>
          </div>

          <div class="drp-actions">
            <button
              v-if="rangeValue?.start"
              class="drp-btn drp-clear"
              :disabled="disabled"
              type="button"
              @click.prevent.stop="clearValue"
            >
              <v-icon name="close" small />
            </button>

            <DateRangePickerTrigger class="drp-btn drp-trigger">
              <v-icon name="today" small />
            </DateRangePickerTrigger>
          </div>
        </div>
      </DateRangePickerField>
    </DateRangePickerAnchor>

    <!-- Popup calendar -->
    <DateRangePickerContent
      class="drp-popup"
      side="bottom"
      :side-offset="6"
      align="start"
      :collision-padding="16"
    >
      <DateRangePickerCalendar v-slot="{ weekDays, grid }" class="drp-calendar">
        <DateRangePickerHeader class="drp-header">
          <DateRangePickerPrev class="drp-nav">
            <v-icon name="chevron_left" small />
          </DateRangePickerPrev>
          <DateRangePickerHeading class="drp-heading" />
          <DateRangePickerNext class="drp-nav">
            <v-icon name="chevron_right" small />
          </DateRangePickerNext>
        </DateRangePickerHeader>

        <div class="drp-months">
          <DateRangePickerGrid
            v-for="month in grid"
            :key="month.value.toString()"
            class="drp-grid"
          >
            <DateRangePickerGridHead>
              <DateRangePickerGridRow class="drp-weekdays">
                <DateRangePickerHeadCell
                  v-for="day in weekDays"
                  :key="day"
                  class="drp-weekday"
                >{{ day }}</DateRangePickerHeadCell>
              </DateRangePickerGridRow>
            </DateRangePickerGridHead>

            <DateRangePickerGridBody>
              <DateRangePickerGridRow
                v-for="(weekDates, idx) in month.rows"
                :key="idx"
                class="drp-week"
              >
                <DateRangePickerCell
                  v-for="date in weekDates"
                  :key="date.toString()"
                  :date="date"
                >
                  <DateRangePickerCellTrigger
                    :day="date"
                    :month="month.value"
                    class="drp-day"
                  />
                </DateRangePickerCell>
              </DateRangePickerGridRow>
            </DateRangePickerGridBody>
          </DateRangePickerGrid>
        </div>
      </DateRangePickerCalendar>
    </DateRangePickerContent>
  </DateRangePickerRoot>
</template>

<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useStores } from '@directus/extensions-sdk';
import { format as formatDateFns } from 'date-fns';
import {
  DateRangePickerRoot,
  DateRangePickerAnchor,
  DateRangePickerField,
  DateRangePickerInput,
  DateRangePickerTrigger,
  DateRangePickerContent,
  DateRangePickerCalendar,
  DateRangePickerHeader,
  DateRangePickerPrev,
  DateRangePickerNext,
  DateRangePickerHeading,
  DateRangePickerGrid,
  DateRangePickerGridHead,
  DateRangePickerGridRow,
  DateRangePickerHeadCell,
  DateRangePickerGridBody,
  DateRangePickerCell,
  DateRangePickerCellTrigger,
} from 'reka-ui';
import type { DateRange as RekaRange } from 'reka-ui';
import type { DateValue } from '@internationalized/date';
import { parseDate } from '@internationalized/date';

interface StoredDateRange { start: string | null; end: string | null }

const props = withDefaults(defineProps<{
  value?: StoredDateRange | null;
  disabled?: boolean;
  format?: 'long' | 'short' | string;
  includeSeconds?: boolean;
  includeTime?: boolean;
  showMonths?: number;
  use24?: boolean;
}>(), {
  value: null,
  disabled: false,
  format: 'long',
  includeSeconds: false,
  includeTime: false,
  showMonths: 2,
  use24: true,
});

const emit = defineEmits<{ (e: 'input', v: StoredDateRange | null): void }>();

const { useUserStore } = useStores();
const userStore = useUserStore();

const locale = computed(() => {
  const userLanguage = userStore.currentUser?.language;
  if (typeof userLanguage === 'string' && userLanguage.length > 0) return userLanguage;

  if (typeof navigator !== 'undefined' && navigator.language) return navigator.language;

  return 'en-US';
});

const toDateValue = (iso: string | null | undefined): DateValue | undefined => {
  if (!iso) return undefined;
  try { return parseDate(iso.slice(0, 10)); } catch { return undefined; }
};

const rangeValue = shallowRef<RekaRange>({
  start: toDateValue(props.value?.start),
  end: toDateValue(props.value?.end),
});

const toNativeDate = (value: string | null | undefined) => {
  if (!value) return null;

  const dateOnlyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed;

  const dateOnly = new Date(`${value.slice(0, 10)}T00:00:00`);
  return Number.isNaN(dateOnly.getTime()) ? null : dateOnly;
};

const formatDate = (value: string | null | undefined) => {
  const date = toNativeDate(value);
  if (!date) return null;

  const format = props.format || 'long';

  if (format !== 'long' && format !== 'short') {
    return formatDateFns(date, format);
  }

  const dateStyle = format === 'short' ? 'short' : 'medium';
  const timeStyle = props.includeSeconds ? 'medium' : 'short';
  const options: Intl.DateTimeFormatOptions = props.includeTime
    ? {
        dateStyle,
        timeStyle,
        hour12: !props.use24,
      }
    : { dateStyle };

  return new Intl.DateTimeFormat(locale.value, options).format(date);
};

const displayValue = computed(() => {
  const start = formatDate(props.value?.start);
  const end = formatDate(props.value?.end);

  if (!start && !end) return null;
  if (start && end) return `${start} — ${end}`;
  return start ?? end;
});

watch(() => props.value, (v) => {
  rangeValue.value = {
    start: toDateValue(v?.start),
    end: toDateValue(v?.end),
  };
}, { deep: true });

const onUpdate = (v: RekaRange | null) => {
  if (!v?.start && !v?.end) { emit('input', null); return; }
  emit('input', {
    start: v?.start?.toString() ?? null,
    end: v?.end?.toString() ?? null,
  });
};

const clearValue = () => {
  rangeValue.value = { start: undefined, end: undefined };
  emit('input', null);
};
</script>

<style scoped>
.drp-field {
  width: 100%;
}

.drp-input-row {
  --v-list-item-color-active: var(--v-list-item-color);
  --v-list-item-background-color-active: var(
    --v-list-item-background-color,
    var(--v-list-background-color, var(--theme--form--field--input--background))
  );

  position: relative;
  display: flex;
  flex: 1 1 100%;
  align-items: center;
  width: 100%;
  min-width: 0;
  height: var(--theme--form--field--input--height);
  max-height: none;
  margin: 0;
  padding: calc(var(--theme--form--field--input--padding) / 2) var(--theme--form--field--input--padding);
  overflow: hidden;
  color: var(--v-list-item-color, var(--v-list-color, var(--theme--form--field--input--foreground, var(--theme--foreground))));
  font-family: var(--theme--fonts--sans--font-family, var(--theme--font-family-sans-serif));
  text-align: start;
  text-decoration: none;
  background-color: var(
    --v-list-item-background-color,
    var(--v-list-background-color, var(--theme--form--field--input--background))
  );
  border: var(--theme--border-width) solid
    var(--v-list-item-border-color, var(--theme--form--field--input--border-color));
  border-radius: var(--theme--border-radius);
  cursor: text;
  transition:
    background-color var(--fast, 125ms) var(--transition, ease),
    border-color var(--fast, 125ms) var(--transition, ease),
    color var(--fast, 125ms) var(--transition, ease);
}

.drp-input-row:hover:not(.drp-input-row-disabled) {
  background-color: var(
    --v-list-item-background-color-hover,
    var(--v-list-background-color-hover, var(--theme--form--field--input--background))
  );
  border-color: var(--v-list-item-border-color-hover, var(--theme--form--field--input--border-color-hover));
}

.drp-input-row:focus-within {
  outline: var(--focus-ring-width, 2px) solid var(--theme--form--field--input--focus-ring-color, var(--theme--primary));
  outline-offset: var(--focus-ring-offset-invert, -2px);
}

.drp-input-row-disabled {
  --v-list-item-background-color: var(--theme--form--field--input--background-subdued);
  --v-list-item-color: var(--theme--foreground-subdued);

  color: var(--theme--form--field--input--foreground-subdued, var(--theme--foreground-subdued));
  cursor: not-allowed;
}

.drp-value {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  min-width: 0;
  min-height: var(--theme--form--field--input--height, 1.5rem);
}

.drp-display-value {
  display: block;
  min-width: 0;
  overflow: hidden;
  color: var(--theme--form--field--input--foreground, var(--theme--foreground));
  font-size: 14px;
  line-height: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drp-seg {
  min-width: 1ch;
  padding: 2px 1px;
  color: inherit;
  font-size: 14px;
  line-height: 20px;
  text-align: center;
  border-radius: calc(var(--theme--border-radius) / 2);
  outline: none;
  caret-color: transparent;
}

.drp-seg:focus {
  color: var(--theme--primary);
  background: var(--theme--primary-background);
}

.drp-literal {
  padding: 0;
  color: var(--theme--form--field--input--foreground-subdued, var(--theme--foreground-subdued));
}

:deep([data-placeholder]) {
  color: var(--theme--form--field--input--foreground-subdued, var(--theme--foreground-subdued));
}

.drp-between {
  flex-shrink: 0;
  padding: 0 10px;
  color: var(--theme--form--field--input--foreground-subdued, var(--theme--foreground-subdued));
  font-size: 13px;
}

.drp-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  margin-inline-start: auto;
  color: var(--theme--foreground-subdued);
}

.drp-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  padding: 0;
  color: var(--theme--foreground-subdued);
  background: transparent;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  transition:
    color var(--fast, 125ms) var(--transition, ease),
    background-color var(--fast, 125ms) var(--transition, ease);
}

.drp-btn:hover {
  color: var(--theme--primary);
  background: transparent;
}

.drp-btn:disabled {
  color: var(--theme--foreground-subdued);
  cursor: not-allowed;
  opacity: 0.5;
}

.drp-input-row-disabled .drp-btn {
  pointer-events: none;
}

.drp-clear {
  margin-left: 0;
}

.drp-clear:hover {
  color: var(--theme--danger);
}

.drp-popup {
  overflow: hidden;
  color: var(--theme--foreground);
  background: var(--theme--form--field--input--background);
  border: var(--theme--border-width, 1px) solid var(--theme--border-color-subdued);
  border-radius: var(--theme--border-radius);
  box-shadow: var(--theme--card--box-shadow, 0 4px 12px rgb(38 50 56 / 0.16));
  z-index: 9999;
}

.drp-calendar {
  font-family: var(--v-input-font-family, var(--theme--fonts--sans--font-family, var(--theme--font-family-sans-serif)));
  font-size: 0.8125rem;
  background: var(--theme--form--field--input--background);
  border-radius: var(--theme--border-radius);
  box-shadow: none;
}

.drp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 0.375rem;
  color: var(--theme--foreground-accent);
  background: var(--theme--background-normal);
}

.drp-heading {
  flex: 1;
  color: var(--theme--foreground);
  font-size: 15px;
  font-weight: 600;
  line-height: 24px;
  text-align: center;
  text-transform: capitalize;
}

.drp-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--theme--foreground-subdued);
  background: transparent;
  border: none;
  border-radius: var(--theme--border-radius);
  cursor: pointer;
  transition:
    color var(--fast, 125ms) var(--transition, ease),
    background-color var(--fast, 125ms) var(--transition, ease);
}

.drp-nav:hover {
  color: var(--theme--primary);
  background: var(--theme--primary-background);
}

.drp-months {
  display: flex;
  gap: 24px;
  padding: 16px;
  background: var(--theme--form--field--input--background);
}

.drp-grid {
  flex: 1;
  min-width: 224px;
  background: var(--theme--form--field--input--background);
  border-collapse: collapse;
  user-select: none;
}

:deep(thead),
:deep(tbody),
:deep(tr),
:deep(th),
:deep(td) {
  background: transparent;
}

.drp-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
  margin-bottom: 0.1875rem;
  background: var(--theme--background-normal);
}

.drp-weekday {
  padding: 6px 0;
  color: var(--theme--foreground-subdued);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  text-align: center;
  text-transform: uppercase;
}

.drp-week {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

:deep(.drp-day) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  margin: 1px;
  color: var(--theme--foreground);
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
  background: none;
  border: none;
  border-radius: var(--theme--border-radius);
  cursor: pointer;
  position: relative;
  transition:
    color var(--fast, 125ms) var(--transition, ease),
    background-color var(--fast, 125ms) var(--transition, ease);
}

:deep(.drp-day:hover:not([data-selected]):not([data-highlighted])) {
  background: var(--theme--background-normal);
}

:deep(.drp-day[data-selected]) {
  background: var(--theme--primary) !important;
  color: #fff !important;
  font-weight: 700;
  border-radius: var(--theme--border-radius) !important;
}

:deep(.drp-day[data-highlighted]) {
  color: var(--theme--primary);
  background: var(--theme--primary-background);
  border-radius: 0;
}

:deep(.drp-day[data-selection-start]:not([data-selection-end])) {
  border-radius: var(--theme--border-radius) 0 0 var(--theme--border-radius);
}

:deep(.drp-day[data-selection-end]:not([data-selection-start])) {
  border-radius: 0 var(--theme--border-radius) var(--theme--border-radius) 0;
}

:deep(.drp-day[data-today]:not([data-selected])) {
  color: var(--theme--primary);
  box-shadow: inset 0 0 0 var(--theme--border-width, 2px) var(--theme--primary);
}

:deep(.drp-day[data-outside-view]) {
  color: var(--theme--foreground-subdued);
  opacity: 0.48;
}

:deep(.drp-day[data-disabled]) {
  color: var(--theme--foreground-subdued);
  cursor: not-allowed;
  opacity: 0.48;
}
</style>
