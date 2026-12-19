// Chibi Pet desktop: transparent always-on-top window wrapping ../../core.
// Tray menu toggles click-through (ignore cursor events) and quit.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use tauri::{
    menu::{Menu, MenuItem},
    tray::TrayIconBuilder,
    Manager,
};
use std::sync::atomic::{AtomicBool, Ordering};

static CLICK_THROUGH: AtomicBool = AtomicBool::new(false);

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let toggle = MenuItem::with_id(app, "toggle", "切换鼠标穿透 Click-through", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "让她休息 Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&toggle, &quit])?;
            TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "quit" => app.exit(0),
                    "toggle" => {
                        let next = !CLICK_THROUGH.load(Ordering::Relaxed);
                        CLICK_THROUGH.store(next, Ordering::Relaxed);
                        if let Some(w) = app.get_webview_window("pet") {
                            let _ = w.set_ignore_cursor_events(next);
                        }
                    }
                    _ => {}
                })
                .build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running chibi pet");
}
