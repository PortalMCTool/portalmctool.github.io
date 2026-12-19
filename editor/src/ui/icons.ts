import { svg } from 'lit'

// Line icons from the Portal design preview.
const paths = {
 upload:'M12 15V3m-5 5 5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 folder:'M2 6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
 lock:'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM7 10V7a5 5 0 0 1 10 0v3m-5 5v2',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
 filter:'M3 7h11m4 0h3M3 17h3m4 0h11M18 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM10 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 sort:'M7 3v18m-4-4 4 4 4-4M12 5h9m-9 5h6m-6 5h3',
 dense:'M3 3h18v18H3ZM7.5 3v18M12 3v18M16.5 3v18M3 7.5h18M3 12h18M3 16.5h18',
 prev:'m14.5 6-6 6 6 6',next:'m9 6 6 6-6 6',back:'M21 12H4m7-7-7 7 7 7',tick:'m5 12 5 5L20 7',
 excluded:'m3 3 18 18M9 5Q17 3 22 12l-3 4M6 6l-4 6q5 9 14 6M10 10q-1 4 4 4',
 menu:'M3 6h18M3 12h18M3 18h18',
 down:'m6 9 6 6 6-6',close:'m6 6 12 12M6 18 18 6',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 package:'m3 6 9-4 9 4v12l-9 4-9-4ZM3 6l9 5 9-5M12 11v11M7.5 4l9 5v4',
 undo:'M3 10h11a6 6 0 0 1 0 12h-2M3 10l5-5M3 10l5 5',redo:'M21 10H10a6 6 0 0 0 0 12h2m9-12-5-5m5 5-5 5',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
 layout:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
 box:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5M12 12v10',
 blocks:'m12 2 5 2.7v5.6L12 13l-5-2.7V4.7ZM7 4.7l5 2.8 5-2.8M12 7.5V13M7 10.3l-5 2.8v5.6l5 2.8 5-2.8V13l5-2.7 5 2.8v5.6l-5 2.8-5-2.8M2 13.1 7 16l5-3 5 3 5-2.9M7 16v5.5M17 16v5.5',
 biomes:'m2 19 6.5-9.5 4.5 6 3-4L22 19ZM14.5 6.5a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0',
 font:'M3 7V4h18v3M12 4v16M8 20h8',
 panel:'M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM2 9h20M9 9v12',
 gear:'M10 2h4l.65 2.3 2 .9 2.2-1 2.7 4.4-1.8 1.8v3.1l1.8 1.9-2.7 4.4-2.2-1-2 .9L14 22h-4l-.65-2.3-2-.9-2.2 1-2.7-4.4 1.8-1.9v-3.1l-1.8-1.8 2.7-4.4 2.2 1 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 external:'M7 17 18 6H7m11 0v11',
 edit:'m15 5 4 4m-16 12 5-1L21 7q1-1-1-3t-3-1L4 16Z',
 eye:'M2 12Q6 4.5 12 4.5T22 12Q18 19.5 12 19.5T2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 image:'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 17l5-5 4 4 4-5 5 5M15 8a1.4 1.4 0 1 1-2.8 0A1.4 1.4 0 1 1 15 8',
 expand:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
 fit:'M2 8V4h4m12 0h4v4m0 8v4h-4M6 20H2v-4M7 8h10v8H7Z',
 sliders:'M3 6h3m4 0h11M3 18h11m4 0h3M3 12h9m4 0h5M6 4h4v4H6Zm6 6h4v4h-4Zm2 6h4v4h-4Z',
 reset:'M3 11a9 9 0 1 1 2.5 7M3 4v7h7',
 copy:'M10 9h9q2 0 2 2v8q0 2-2 2h-9q-2 0-2-2v-8q0-2 2-2ZM4 15Q2 15 2 13V5q0-2 2-2h9q2 0 2 2v1',
 pointer:'m4 3 16.5 7-7 2.5 5.5 6-2 2-5.5-6L9 21Z',
 hand:'M6 13V6a1.7 1.7 0 0 1 3.4 0v5V3.7a1.7 1.7 0 0 1 3.4 0V11 5a1.7 1.7 0 0 1 3.4 0v7-4.5a1.7 1.7 0 1 1 3.4 0V15q0 7-6.5 7-4.5 0-7-3L2 13a1.8 1.8 0 0 1 2.5-2Z',
 grid:'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1ZM9 3v18M15 3v18M3 9h18M3 15h18',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM8 12l3 3 5-6',
 ruler:'M4 4h16v16H4ZM8 4v4m4-4v2m4-2v4M4 12h2m-2 4h4',
 braces:'M8 3H7a2 2 0 0 0-2 2v5l-2 2 2 2v5a2 2 0 0 0 2 2h1m8-18h1a2 2 0 0 1 2 2v5l2 2-2 2v5a2 2 0 0 1-2 2h-1'
}

export type Icon = keyof typeof paths

export function icon(name: Icon) {
  return svg`<svg aria-hidden="true" viewBox="0 0 24 24"><path d=${paths[name]} /></svg>`
}
