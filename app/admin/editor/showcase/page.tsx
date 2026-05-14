import { ShowcaseForm } from './showcase-form'
import { ShowcaseImportForm } from './showcase-import-form'

export default function ShowcaseEditor() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Echoes</div>
        <h1 className="text-3xl font-semibold tracking-tight">上传奖项 · 荣誉回响</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          对应前端「荣誉回响」面板，上传奖项图片、名称与说明，审核通过后生成奖杯卡片。
        </p>
      </header>
      <ShowcaseImportForm />
      <ShowcaseForm />
    </div>
  )
}
