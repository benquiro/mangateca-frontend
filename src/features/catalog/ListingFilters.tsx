import { useId } from 'react'

import { ClearFiltersButton } from '@/shared/components/ClearFiltersButton'
import { Checkbox, Radio } from '@/shared/ui/choice'
import { Collapsible } from '@/shared/ui/collapsible'
import { Switch } from '@/shared/ui/switch'

import {
  PUBLISHED,
  TYPES,
  type ListingFilters as Filters,
  type ListingPreset,
  type Patch,
} from './listing'
import { OptionGroup } from './OptionGroup'
import { PriceFilter } from './PriceFilter'
import type { useFilterOptions } from './useFilterOptions'

interface ListingFiltersProps {
  filters: Filters
  preset: ListingPreset
  options: ReturnType<typeof useFilterOptions>
  /** Changes of the URL: a value sets the param, `undefined` removes it. */
  onChange: (patch: Patch) => void
  onClear: () => void
  hasActive: boolean
  /** Text of "Buscar autor", for the page to ask the API. */
  onAuthorSearch: (text: string) => void
}

/** Filter column. Every change applies at once; there is no "Aplicar". */
export function ListingFilters({
  filters,
  preset,
  options,
  onChange,
  onClear,
  hasActive,
  onAuthorSearch,
}: ListingFiltersProps) {
  const titleId = useId()
  const fixed = preset.fixed ?? {}
  return (
    <aside aria-labelledby={titleId}>
      <div className="flex items-center justify-between">
        <h2 id={titleId} className="text-base font-bold">
          Filtros
        </h2>
        <ClearFiltersButton onClick={onClear} active={hasActive} />
      </div>

      <form className="mt-3 divide-y" onSubmit={(event) => event.preventDefault()}>
        <div className="space-y-3 py-4">
          <Switch
            label="Solo disponibles"
            checked={filters.available}
            onChange={(event) => onChange({ available: event.target.checked ? 'true' : undefined })}
          />
          {!fixed.onSale && (
            <Switch
              label="En oferta"
              checked={filters.onSale}
              onChange={(event) => onChange({ onSale: event.target.checked ? 'true' : undefined })}
            />
          )}
        </div>

        {!fixed.type && (
          <Collapsible title="Tipo" defaultOpen>
            <fieldset className="pb-3">
              <legend className="sr-only">Tipo</legend>
              <ul className="space-y-2.5">
                {TYPES.map((type) => (
                  <li key={type.value}>
                    <Checkbox
                      label={type.label}
                      checked={filters.type.includes(type.value)}
                      onChange={(event) =>
                        onChange({
                          type: event.target.checked
                            ? [...filters.type, type.value]
                            : filters.type.filter((value) => value !== type.value),
                        })
                      }
                    />
                  </li>
                ))}
              </ul>
            </fieldset>
          </Collapsible>
        )}

        <Collapsible title="Género" defaultOpen>
          <OptionGroup
            legend="Género"
            options={options.genres.data ?? []}
            loading={options.genres.isPending}
            selected={filters.genreId}
            onChange={(ids) => onChange({ genreId: ids })}
          />
        </Collapsible>

        <Collapsible title="Precio" defaultOpen>
          <PriceFilter
            min={filters.minPrice}
            max={filters.maxPrice}
            onChange={({ min, max }) =>
              onChange({
                minPrice: min ? String(min) : undefined,
                maxPrice: max ? String(max) : undefined,
              })
            }
          />
        </Collapsible>

        {!fixed.upcoming && (
          <Collapsible title="Fecha de publicación" defaultOpen>
            <fieldset className="pb-3">
              <legend className="sr-only">Fecha de publicación</legend>
              <ul className="space-y-2.5">
                <li>
                  <Radio
                    name="published"
                    label="Cualquier fecha"
                    checked={!filters.published}
                    onChange={() => onChange({ published: undefined })}
                  />
                </li>
                {PUBLISHED.map((choice) => (
                  <li key={choice.value}>
                    <Radio
                      name="published"
                      label={choice.label}
                      checked={filters.published === choice.value}
                      onChange={() => onChange({ published: choice.value })}
                    />
                  </li>
                ))}
              </ul>
            </fieldset>
          </Collapsible>
        )}

        <Collapsible title="Autor">
          <OptionGroup
            legend="Autor"
            searchLabel="Buscar autor"
            onSearch={onAuthorSearch}
            options={options.authors.data ?? []}
            loading={options.authors.isPending}
            selected={filters.authorId}
            onChange={(ids) => onChange({ authorId: ids })}
          />
        </Collapsible>

        <Collapsible title="Editorial">
          <OptionGroup
            legend="Editorial"
            options={options.publishers.data ?? []}
            loading={options.publishers.isPending}
            selected={filters.publisherId}
            onChange={(ids) => onChange({ publisherId: ids })}
          />
        </Collapsible>

        <Collapsible title="Serie">
          <OptionGroup
            legend="Serie"
            searchLabel="Buscar serie"
            options={options.series.data ?? []}
            loading={options.series.isPending}
            selected={filters.seriesId}
            onChange={(ids) => onChange({ seriesId: ids })}
          />
        </Collapsible>
      </form>
    </aside>
  )
}
