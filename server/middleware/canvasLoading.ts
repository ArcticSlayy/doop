import { canvasPages } from '../../shared/pages.ts'
import express from 'express'
import { store, type HoldScope } from '../store.ts'
import * as actions from '../actions.ts'

/* Every route naming a canvas, frame or comment gets the frame HTML its
   handler reads loaded before it runs (store.loadPages), so handlers keep
   reading the store synchronously, and the canvas held until the response is
   done, so a handler awaiting something slow (an import, a render) keeps it.
   A frame's routes load the frame's page and the canvas's component mains
   (store.loadForFrames); a canvas's routes load the whole canvas, except the
   ones below that read no frame HTML or name the frames they work on, so
   opening and editing one page of a large canvas never reads the others.
   Behind the session gate, so only a signed-in request can bring a canvas
   into memory. */
/** What a route reads: loaded before it runs, and held (`scope`) until its response is done. */
type LoadTarget = { canvasId: string; load: () => Promise<unknown>; scope?: HoldScope }

const wholeCanvas = (canvasId: string): LoadTarget => ({ canvasId, load: () => store.load(canvasId), scope: 'all' })

const framesOfCanvas = (canvasId: string, frameIds: readonly string[]): LoadTarget => ({
  canvasId,
  load: () => store.loadForFrames(canvasId, frameIds),
  scope: store.framesScope(canvasId, frameIds),
})

/** No frame HTML, but what is kept with an open canvas (its agent tasks): every route may read
 *  that (store.loadContent). Nothing is held: no page is read for it. */
const contentOf = (canvasId: string): LoadTarget => ({ canvasId, load: () => store.loadContent(canvasId) })

export function loadFirst(
  target: (req: express.Request) => LoadTarget | undefined | Promise<LoadTarget | undefined>,
): express.RequestHandler {
  return (req, res, next) => {
    const load = (found: LoadTarget | undefined) => {
      if (!found) return next()
      found.load().then(() => {
        if (found.scope) res.once('close', store.hold(found.canvasId, found.scope))
        next()
      }, next)
    }
    const found = target(req)
    if (found instanceof Promise) found.then(load, next)
    else load(found)
  }
}

/** Canvas routes that read no frame HTML: only what is kept with the open canvas is loaded for them. */
const HTML_FREE_CANVAS_ROUTES: readonly [method: string, path: RegExp][] = [
  ['GET', /^\/(activity|agents|fonts|members|component-libraries|components\/[^/]+\/revisions)$/],
  ['PUT', /^\/(thumbnail|guides\/[^/]+|pages\/[^/]+\/(background|flow-start))$/],
  ['DELETE', /^\/guides\/[^/]+$/],
  /* a canvas comment is pinned to a page point; a copy reads its own page (store.duplicatePage) */
  ['POST', /^\/(comments|pages\/[^/]+\/duplicate)$/],
]

/** What a canvas route reads: nothing, the frames it names, the page it draws
 *  on, or (any other route) the whole canvas. */
export function canvasRouteTarget(req: express.Request): LoadTarget | undefined {
  const canvasId = String(req.params.id)
  const canvas = store.getCanvas(canvasId)
  if (!canvas) return undefined
  if (HTML_FREE_CANVAS_ROUTES.some(([method, path]) => req.method === method && path.test(req.path)))
    return contentOf(canvasId)
  const body: unknown = req.body
  /* a ticket for the actor: the frame the browser is about to edit there, so
     the server follows the actor with that frame known (store.loadForFrames).
     A request naming no frame (a browser from before) loads the canvas whole */
  const ticketFrame = req.query.frameId
  if (req.method === 'GET' && req.path === '/actor' && typeof ticketFrame === 'string') {
    if (store.getFrame(ticketFrame)?.canvasId === canvasId) return framesOfCanvas(canvasId, [ticketFrame])
  }
  if (req.method === 'POST' && req.path === '/frames') {
    const named = (body as { pageId?: unknown } | undefined)?.pageId
    const pageId = typeof named === 'string' ? named : canvasPages(canvas)[0]!.id
    return { canvasId, load: () => store.loadForPage(canvasId, pageId), scope: store.pageScope(canvasId, pageId) }
  }
  if (req.method === 'PUT' && req.path === '/stack') {
    const writes = (body as { frames?: unknown } | undefined)?.frames
    const ids = Array.isArray(writes)
      ? writes.flatMap((w: { id?: unknown }) => (typeof w?.id === 'string' ? [w.id] : []))
      : []
    return framesOfCanvas(canvasId, ids)
  }
  return wholeCanvas(canvasId)
}

/** What a frame route reads: the frame's page and the component mains, except
 *  a deletion (a deleted main's component looks for it in every frame) and the
 *  instance routes (they work across the canvas), which load it whole. */
export function frameRouteTarget(req: express.Request): LoadTarget | undefined {
  const frameId = String(req.params.id)
  const canvasId = store.getFrame(frameId)?.canvasId
  if (!canvasId) return undefined
  if ((req.method === 'DELETE' && req.path === '/') || req.path.startsWith('/instances')) return wholeCanvas(canvasId)
  return framesOfCanvas(canvasId, [frameId])
}

/** What a comment route reads: the frame it is pinned to and the frame a
 *  move takes it to (an element's id is stamped there). A canvas comment reads none.
 *  Finding the comment reads its canvas's comments when they are not in memory. */
export async function commentRouteTarget(req: express.Request): Promise<LoadTarget | undefined> {
  const comment = await actions.comment(String(req.params.id))
  if (!comment) return undefined
  const canvasId = comment.canvasId
  const moveTo = (req.body as { frameId?: unknown } | undefined)?.frameId
  const frameIds = [comment.frameId, moveTo].filter(
    (id): id is string => typeof id === 'string' && store.getFrame(id)?.canvasId === canvasId,
  )
  if (!frameIds.length) return contentOf(canvasId)
  return framesOfCanvas(canvasId, frameIds)
}
