// Temporary home until the real page arrives (home page delivery); it keeps `/` working.
export function HomePlaceholder() {
  return (
    <div className="pt-20">
      <h1 className="text-5xl leading-[1.05] font-extrabold tracking-tight text-balance">
        Mangateca
      </h1>
      <p className="mt-3 text-muted-foreground">Manga, cómics y libros en español.</p>
    </div>
  )
}
