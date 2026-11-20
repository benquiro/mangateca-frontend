function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div className="px-3 sm:px-6">
      <dt className="text-[0.8125rem] text-muted-foreground">{term}</dt>
      <dd className="mt-1 text-base font-extrabold text-foreground tabular-nums sm:text-xl">
        {value}
      </dd>
    </div>
  )
}

/** The three figures people look for first, above the shipping text. */
export function ShippingFacts({ freeFrom }: { freeFrom: string }) {
  return (
    <dl className="grid grid-cols-3 divide-x rounded-2xl bg-card py-5 shadow-border">
      <Fact term="Envío" value="$3.990" />
      <Fact term="Gratis desde" value={freeFrom} />
      <Fact term="Cobertura" value="Todo Chile" />
    </dl>
  )
}
