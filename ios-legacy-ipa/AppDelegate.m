#import "AppDelegate.h"
#import "ChatViewController.h"

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions {
    self.window = [[UIWindow alloc] initWithFrame:[UIScreen mainScreen].bounds];

    UINavigationBar *bar = [UINavigationBar appearance];
    bar.barStyle = UIBarStyleBlack;
    bar.barTintColor = [UIColor colorWithRed:0.24 green:0.35 blue:0.51 alpha:1.0];
    bar.tintColor = [UIColor whiteColor];
    bar.translucent = NO;
    bar.titleTextAttributes = @{
        NSForegroundColorAttributeName: [UIColor whiteColor]
    };

    ChatViewController *chatVC = [[ChatViewController alloc] init];
    UINavigationController *nav = [[UINavigationController alloc] initWithRootViewController:chatVC];

    self.window.rootViewController = nav;
    [self.window makeKeyAndVisible];
    return YES;
}

@end
