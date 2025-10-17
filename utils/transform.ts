export const dateToString = (date: Date) => {
    return date.toLocaleDateString(undefined, { day: '2-digit', year: 'numeric', month: 'short' })
}

export const timeTostring = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();

    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;

    return `${hours.toString().padStart(2, '0')} : ${minutes.toString().padStart(2, '0')} ${period}`
}

export function formatNumber(num: number | undefined | null): string {
    if (num === undefined || num === null) return "0";
    if (num >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1).replace(/\.0$/, "") + "B";
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
    if (num >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, "") + "K";
    return num.toString();
}
