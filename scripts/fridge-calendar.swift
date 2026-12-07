import EventKit
import Foundation

let store = EKEventStore()
if CommandLine.arguments.contains("--authorize") {
    guard try await store.requestFullAccessToEvents() else { exit(2) }
}
guard EKEventStore.authorizationStatus(for: .event) == .fullAccess else { exit(2) }

let calendars = store.calendars(for: .event).filter {
    $0.source.sourceType == .calDAV && $0.source.title.lowercased().contains("naver")
}
guard !calendars.isEmpty else { exit(3) }

var calendar = Calendar(identifier: .gregorian)
calendar.timeZone = TimeZone(identifier: "Asia/Seoul")!
let start = calendar.startOfDay(for: Date())
let end = calendar.date(byAdding: .day, value: 1, to: start)!
let time = DateFormatter()
time.timeZone = calendar.timeZone
time.locale = Locale(identifier: "en_US_POSIX")
time.dateFormat = "HH:mm"

struct Event: Encodable {
    let title: String
    let time: String
}

let events = store.events(matching: store.predicateForEvents(withStart: start, end: end, calendars: calendars))
    .filter { $0.status != .canceled && $0.startDate < end && ($0.endDate > start || $0.startDate >= start) }
    .sorted { ($0.startDate, $0.title ?? "") < ($1.startDate, $1.title ?? "") }
    .map { Event(title: $0.title ?? "제목 없는 일정", time: $0.isAllDay ? "종일" : time.string(from: $0.startDate)) }

print(String(decoding: try JSONEncoder().encode(events), as: UTF8.self))
