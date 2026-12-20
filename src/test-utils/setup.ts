// Shared test environment fixes. jsdom has no layout engine and no
// ResizeObserver implementation.

// The ResizeObserver stub satisfies useViewport's observation setup.
class ResizeObserverStub {
  public disconnect(): void {
    return undefined;
  }
  public observe(): void {
    return undefined;
  }
  public unobserve(): void {
    return undefined;
  }
}

globalThis.ResizeObserver = ResizeObserverStub;

// The clock's font-sizing loop compares its measured size to the viewport.
// Without this stub, jsdom's always-zero rects would spin that loop forever.
HTMLElement.prototype.getBoundingClientRect = (): DOMRect =>
  ({
    bottom: 10000,
    height: 10000,
    left: 0,
    right: 10000,
    top: 0,
    width: 10000,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }) as DOMRect;
