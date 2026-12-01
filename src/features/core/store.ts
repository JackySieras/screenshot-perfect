import { produce } from "immer";
import { toast } from "sonner";
import { create } from "zustand";
import { useSession } from "@/features/auth/session";
import { uid } from "@/shared/format";
import { createTabTransport, type Transport } from "@/shared/realtime";
import { applyEvent } from "./reducer";
import { createSeed } from "./seed";
import type { Domain, DomainEvent, EventBody } from "./types";

const EMPTY: Domain = {
  version: 0, staff: [], tables: [], menu: [], ingredients: [], orders: [], shifts: [],
  waste: [], purchaseOrders: [], notices: [], audit: [],
};

interface DomainStore extends Domain {
  booted: boolean;
}

export const useDomain = create<DomainStore>()(() => ({ ...EMPTY, booted: false }));

let transport: Transport | null = null;

/** Starts the example restaurant in the browser. Safe to call more than once. */
export function bootDomain(): void {
  if (typeof window === "undefined" || useDomain.getState().booted) return;
  useDomain.setState({ ...createSeed(Date.now()), booted: true });
  transport = createTabTransport();
  const self = transport;
  self.subscribe((msg) => {
    if (msg.kind === "hello") {
      const { booted: _booted, ...state } = useDomain.getState();
      void self.send({ kind: "snapshot", from: self.id, state });
    } else if (msg.kind === "snapshot") {
      // A tab that has seen more of the service wins; a fresh tab adopts it.
      if (msg.state.version > useDomain.getState().version) useDomain.setState(msg.state);
    } else if (msg.kind === "event") {
      useDomain.setState((s) => produce(s, (d) => applyEvent(d, msg.event)));
    } else {
      useSession.getState().signOut();
    }
  });
  void self.send({ kind: "hello", from: self.id });
}

/**
 * The only way to change restaurant data. The screen updates at once (optimistic); the event
 * then goes out to the other terminals, and if it is refused the change is rolled back.
 */
export function dispatch(body: EventBody): string {
  const by = useSession.getState().staff?.id ?? "sistema";
  const event: DomainEvent = { ...body, id: uid(), at: Date.now(), by };
  const before = useDomain.getState();
  useDomain.setState((s) => produce(s, (d) => applyEvent(d, event)));
  transport?.send({ kind: "event", from: transport.id, event }).catch(() => {
    useDomain.setState(before);
    toast.error("No se pudo guardar el cambio. Se deshizo en pantalla.");
  });
  return event.id;
}

export function signOutOtherTerminals(): void {
  if (transport) void transport.send({ kind: "sign-out-others", from: transport.id });
}

export const staffName = (d: Pick<Domain, "staff">, id: string | null) =>
  d.staff.find((s) => s.id === id)?.name ?? "Sin asignar";
