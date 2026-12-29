// One style: 24 box, 2.25 line, round ends
const icon = (path: string) =>
  function Icon() {
    return (
      <svg
        className="icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={path} />
      </svg>
    );
  };

export const Plus = icon('M12 5v14M5 12h14');
export const Minus = icon('M5 12h14');
export const Bag = icon('M5 8h14l-1 12H6L5 8Zm4 0V7a3 3 0 0 1 6 0v1');
export const Lines = icon('M4 7h16M4 12h16M4 17h16');
export const Cross = icon('M6 6l12 12M18 6L6 18');
export const Phone = icon(
  'M6.5 3.5 9 4l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5.5 2.500c0 1.500-1.500 3-3 3C10 20.500 3.500 14 3.500 6.500c0-1.500 1.500-3 3-3Z',
);
export const Chat = icon('M4 20l1.300-4A8 8 0 1 1 8.500 19L4 20Z');
