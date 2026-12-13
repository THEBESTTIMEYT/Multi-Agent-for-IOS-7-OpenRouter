#import "ChatViewController.h"
#import "ModelPickerViewController.h"
#import "SettingsViewController.h"
#import <Security/Security.h>

static NSString * const kSavedMessagesKey = @"or_saved_messages_v1";
static NSString * const kSavedModelIdKey = @"or_selected_model_id";
static NSString * const kSavedModelNameKey = @"or_selected_model_name";

@interface ChatBubbleCell : UITableViewCell
@property (nonatomic, strong) UIView *bubbleView;
@property (nonatomic, strong) UILabel *messageLabel;
@property (nonatomic, strong) NSLayoutConstraint *leadingConstraint;
@property (nonatomic, strong) NSLayoutConstraint *trailingConstraint;
@property (nonatomic, strong) NSLayoutConstraint *maxLeadingConstraint;
@property (nonatomic, strong) NSLayoutConstraint *maxTrailingConstraint;
@end

@implementation ChatBubbleCell

- (instancetype)initWithStyle:(UITableViewCellStyle)style reuseIdentifier:(NSString *)reuseIdentifier {
    self = [super initWithStyle:style reuseIdentifier:reuseIdentifier];
    if (self) {
        self.backgroundColor = [UIColor clearColor];
        self.contentView.backgroundColor = [UIColor clearColor];
        self.selectionStyle = UITableViewCellSelectionStyleNone;

        self.bubbleView = [[UIView alloc] init];
        self.bubbleView.translatesAutoresizingMaskIntoConstraints = NO;
        self.bubbleView.layer.cornerRadius = 16.0;
        self.bubbleView.layer.borderWidth = 1.0;
        [self.contentView addSubview:self.bubbleView];

        self.messageLabel = [[UILabel alloc] init];
        self.messageLabel.translatesAutoresizingMaskIntoConstraints = NO;
        self.messageLabel.numberOfLines = 0;
        self.messageLabel.font = [UIFont systemFontOfSize:16.0];
        self.messageLabel.textAlignment = NSTextAlignmentNatural;
        [self.bubbleView addSubview:self.messageLabel];

        [self.contentView addConstraints:@[
            [NSLayoutConstraint constraintWithItem:self.bubbleView attribute:NSLayoutAttributeTop relatedBy:NSLayoutRelationEqual toItem:self.contentView attribute:NSLayoutAttributeTop multiplier:1.0 constant:6.0],
            [NSLayoutConstraint constraintWithItem:self.bubbleView attribute:NSLayoutAttributeBottom relatedBy:NSLayoutRelationEqual toItem:self.contentView attribute:NSLayoutAttributeBottom multiplier:1.0 constant:-6.0]
        ]];

        self.leadingConstraint = [NSLayoutConstraint constraintWithItem:self.bubbleView attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationEqual toItem:self.contentView attribute:NSLayoutAttributeLeading multiplier:1.0 constant:14.0];
        self.trailingConstraint = [NSLayoutConstraint constraintWithItem:self.bubbleView attribute:NSLayoutAttributeTrailing relatedBy:NSLayoutRelationEqual toItem:self.contentView attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:-14.0];
        self.maxTrailingConstraint = [NSLayoutConstraint constraintWithItem:self.bubbleView attribute:NSLayoutAttributeTrailing relatedBy:NSLayoutRelationLessThanOrEqual toItem:self.contentView attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:-64.0];
        self.maxLeadingConstraint = [NSLayoutConstraint constraintWithItem:self.bubbleView attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationGreaterThanOrEqual toItem:self.contentView attribute:NSLayoutAttributeLeading multiplier:1.0 constant:64.0];

        [self.bubbleView addConstraints:@[
            [NSLayoutConstraint constraintWithItem:self.messageLabel attribute:NSLayoutAttributeTop relatedBy:NSLayoutRelationEqual toItem:self.bubbleView attribute:NSLayoutAttributeTop multiplier:1.0 constant:10.0],
            [NSLayoutConstraint constraintWithItem:self.messageLabel attribute:NSLayoutAttributeBottom relatedBy:NSLayoutRelationEqual toItem:self.bubbleView attribute:NSLayoutAttributeBottom multiplier:1.0 constant:-10.0],
            [NSLayoutConstraint constraintWithItem:self.messageLabel attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationEqual toItem:self.bubbleView attribute:NSLayoutAttributeLeading multiplier:1.0 constant:14.0],
            [NSLayoutConstraint constraintWithItem:self.messageLabel attribute:NSLayoutAttributeTrailing relatedBy:NSLayoutRelationEqual toItem:self.bubbleView attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:-14.0]
        ]];
    }
    return self;
}

- (void)configureWithRole:(NSString *)role text:(NSString *)text blueTheme:(BOOL)blueTheme isError:(BOOL)isError {
    self.messageLabel.text = text;

    [self.contentView removeConstraint:self.leadingConstraint];
    [self.contentView removeConstraint:self.trailingConstraint];
    [self.contentView removeConstraint:self.maxLeadingConstraint];
    [self.contentView removeConstraint:self.maxTrailingConstraint];

    if ([role isEqualToString:@"user"]) {
        [self.contentView addConstraint:self.trailingConstraint];
        [self.contentView addConstraint:self.maxLeadingConstraint];
        if (blueTheme) {
            self.bubbleView.backgroundColor = [UIColor colorWithRed:0.16 green:0.49 blue:0.90 alpha:1.0];
            self.bubbleView.layer.borderColor = [UIColor colorWithRed:0.10 green:0.35 blue:0.68 alpha:1.0].CGColor;
            self.messageLabel.textColor = [UIColor whiteColor];
        } else {
            self.bubbleView.backgroundColor = [UIColor colorWithRed:0.71 green:0.92 blue:0.41 alpha:1.0];
            self.bubbleView.layer.borderColor = [UIColor colorWithRed:0.45 green:0.68 blue:0.16 alpha:1.0].CGColor;
            self.messageLabel.textColor = [UIColor colorWithRed:0.06 green:0.09 blue:0.16 alpha:1.0];
        }
    } else {
        [self.contentView addConstraint:self.leadingConstraint];
        [self.contentView addConstraint:self.maxTrailingConstraint];
        if (isError) {
            self.bubbleView.backgroundColor = [UIColor colorWithRed:1.0 green:0.92 blue:0.92 alpha:1.0];
            self.bubbleView.layer.borderColor = [UIColor colorWithRed:0.85 green:0.35 blue:0.35 alpha:1.0].CGColor;
            self.messageLabel.textColor = [UIColor colorWithRed:0.55 green:0.08 blue:0.08 alpha:1.0];
        } else {
            self.bubbleView.backgroundColor = [UIColor whiteColor];
            self.bubbleView.layer.borderColor = [UIColor colorWithRed:0.74 green:0.78 blue:0.83 alpha:1.0].CGColor;
            self.messageLabel.textColor = [UIColor colorWithRed:0.07 green:0.09 blue:0.15 alpha:1.0];
        }
    }
}

@end

@interface ChatViewController () <UITableViewDataSource, UITableViewDelegate, UITextFieldDelegate, ModelPickerDelegate, SettingsViewControllerDelegate, NSURLSessionDelegate>
@property (nonatomic, strong) UITableView *tableView;
@property (nonatomic, strong) UIView *composerBar;
@property (nonatomic, strong) UITextField *inputField;
@property (nonatomic, strong) UIButton *sendButton;
@property (nonatomic, strong) UIButton *modelTitleButton;
@property (nonatomic, strong) NSLayoutConstraint *composerBottomConstraint;
@property (nonatomic, strong) NSMutableArray<NSDictionary *> *messages;
@property (nonatomic, copy) NSString *selectedModelId;
@property (nonatomic, copy) NSString *selectedModelName;
@property (nonatomic, assign) BOOL isSending;
@end

@implementation ChatViewController

- (void)viewDidLoad {
    [super viewDidLoad];
    self.view.backgroundColor = [UIColor colorWithRed:0.86 green:0.89 blue:0.93 alpha:1.0];

    NSUserDefaults *ud = [NSUserDefaults standardUserDefaults];
    self.selectedModelId = [ud stringForKey:kSavedModelIdKey] ?: @"openai/gpt-4o-mini";
    self.selectedModelName = [ud stringForKey:kSavedModelNameKey] ?: @"GPT-4o Mini";

    [self loadSavedMessages];
    [self setupNavigationBar];
    [self setupChatViews];
    [self registerKeyboardNotifications];
}

- (void)dealloc {
    [[NSNotificationCenter defaultCenter] removeObserver:self];
}

- (void)setupNavigationBar {
    self.navigationItem.leftBarButtonItem = [[UIBarButtonItem alloc]
        initWithTitle:@"Clear"
        style:UIBarButtonItemStylePlain
        target:self
        action:@selector(clearButtonTapped)];

    self.navigationItem.rightBarButtonItem = [[UIBarButtonItem alloc]
        initWithTitle:@"Settings"
        style:UIBarButtonItemStylePlain
        target:self
        action:@selector(openSettings)];

    self.modelTitleButton = [UIButton buttonWithType:UIButtonTypeSystem];
    self.modelTitleButton.frame = CGRectMake(0, 0, 220, 34);
    self.modelTitleButton.titleLabel.font = [UIFont boldSystemFontOfSize:15.0];
    self.modelTitleButton.titleLabel.lineBreakMode = NSLineBreakByTruncatingTail;
    [self.modelTitleButton setTitleColor:[UIColor whiteColor] forState:UIControlStateNormal];
    [self.modelTitleButton addTarget:self action:@selector(openModelPicker) forControlEvents:UIControlEventTouchUpInside];
    [self refreshModelTitle];
    self.navigationItem.titleView = self.modelTitleButton;
}

- (void)refreshModelTitle {
    NSString *label = [NSString stringWithFormat:@"%@ ▾", self.selectedModelName ?: self.selectedModelId];
    [self.modelTitleButton setTitle:label forState:UIControlStateNormal];
}

- (void)setupChatViews {
    self.tableView = [[UITableView alloc] initWithFrame:CGRectZero style:UITableViewStylePlain];
    self.tableView.translatesAutoresizingMaskIntoConstraints = NO;
    self.tableView.backgroundColor = [UIColor clearColor];
    self.tableView.separatorStyle = UITableViewCellSeparatorStyleNone;
    self.tableView.dataSource = self;
    self.tableView.delegate = self;
    self.tableView.estimatedRowHeight = 68.0;
    if ([UIAlertController class]) {
        self.tableView.rowHeight = UITableViewAutomaticDimension;
    }
    self.tableView.keyboardDismissMode = UIScrollViewKeyboardDismissModeInteractive;
    [self.tableView registerClass:[ChatBubbleCell class] forCellReuseIdentifier:@"BubbleCell"];
    [self.view addSubview:self.tableView];

    UILongPressGestureRecognizer *longPress = [[UILongPressGestureRecognizer alloc]
        initWithTarget:self
        action:@selector(handleLongPress:)];
    [self.tableView addGestureRecognizer:longPress];

    self.composerBar = [[UIView alloc] init];
    self.composerBar.translatesAutoresizingMaskIntoConstraints = NO;
    self.composerBar.backgroundColor = [UIColor colorWithRed:0.83 green:0.85 blue:0.89 alpha:1.0];
    self.composerBar.layer.borderColor = [UIColor colorWithRed:0.62 green:0.66 blue:0.72 alpha:1.0].CGColor;
    self.composerBar.layer.borderWidth = 0.5;
    [self.view addSubview:self.composerBar];

    self.inputField = [[UITextField alloc] init];
    self.inputField.translatesAutoresizingMaskIntoConstraints = NO;
    self.inputField.backgroundColor = [UIColor whiteColor];
    self.inputField.placeholder = @"Message via OpenRouter...";
    self.inputField.font = [UIFont systemFontOfSize:16.0];
    self.inputField.layer.cornerRadius = 17.0;
    self.inputField.layer.borderWidth = 1.0;
    self.inputField.layer.borderColor = [UIColor colorWithRed:0.65 green:0.69 blue:0.75 alpha:1.0].CGColor;
    self.inputField.leftView = [[UIView alloc] initWithFrame:CGRectMake(0, 0, 14, 34)];
    self.inputField.leftViewMode = UITextFieldViewModeAlways;
    self.inputField.rightView = [[UIView alloc] initWithFrame:CGRectMake(0, 0, 10, 34)];
    self.inputField.rightViewMode = UITextFieldViewModeAlways;
    self.inputField.returnKeyType = UIReturnKeySend;
    self.inputField.delegate = self;
    [self.composerBar addSubview:self.inputField];

    self.sendButton = [UIButton buttonWithType:UIButtonTypeSystem];
    self.sendButton.translatesAutoresizingMaskIntoConstraints = NO;
    self.sendButton.backgroundColor = [UIColor colorWithRed:0.16 green:0.47 blue:0.90 alpha:1.0];
    self.sendButton.layer.cornerRadius = 17.0;
    self.sendButton.titleLabel.font = [UIFont boldSystemFontOfSize:15.0];
    [self.sendButton setTitle:@"Send" forState:UIControlStateNormal];
    [self.sendButton setTitleColor:[UIColor whiteColor] forState:UIControlStateNormal];
    [self.sendButton addTarget:self action:@selector(sendButtonTapped) forControlEvents:UIControlEventTouchUpInside];
    [self.composerBar addSubview:self.sendButton];

    self.composerBottomConstraint = [NSLayoutConstraint constraintWithItem:self.composerBar attribute:NSLayoutAttributeBottom relatedBy:NSLayoutRelationEqual toItem:self.view attribute:NSLayoutAttributeBottom multiplier:1.0 constant:0.0];

    [self.view addConstraints:@[
        [NSLayoutConstraint constraintWithItem:self.tableView attribute:NSLayoutAttributeTop relatedBy:NSLayoutRelationEqual toItem:self.view attribute:NSLayoutAttributeTop multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.tableView attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationEqual toItem:self.view attribute:NSLayoutAttributeLeading multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.tableView attribute:NSLayoutAttributeTrailing relatedBy:NSLayoutRelationEqual toItem:self.view attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.tableView attribute:NSLayoutAttributeBottom relatedBy:NSLayoutRelationEqual toItem:self.composerBar attribute:NSLayoutAttributeTop multiplier:1.0 constant:0.0],

        [NSLayoutConstraint constraintWithItem:self.composerBar attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationEqual toItem:self.view attribute:NSLayoutAttributeLeading multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.composerBar attribute:NSLayoutAttributeTrailing relatedBy:NSLayoutRelationEqual toItem:self.view attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.composerBar attribute:NSLayoutAttributeHeight relatedBy:NSLayoutRelationEqual toItem:nil attribute:NSLayoutAttributeNotAnAttribute multiplier:1.0 constant:54.0],
        self.composerBottomConstraint
    ]];

    [self.composerBar addConstraints:@[
        [NSLayoutConstraint constraintWithItem:self.inputField attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationEqual toItem:self.composerBar attribute:NSLayoutAttributeLeading multiplier:1.0 constant:10.0],
        [NSLayoutConstraint constraintWithItem:self.inputField attribute:NSLayoutAttributeCenterY relatedBy:NSLayoutRelationEqual toItem:self.composerBar attribute:NSLayoutAttributeCenterY multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.inputField attribute:NSLayoutAttributeHeight relatedBy:NSLayoutRelationEqual toItem:nil attribute:NSLayoutAttributeNotAnAttribute multiplier:1.0 constant:36.0],

        [NSLayoutConstraint constraintWithItem:self.sendButton attribute:NSLayoutAttributeLeading relatedBy:NSLayoutRelationEqual toItem:self.inputField attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:8.0],
        [NSLayoutConstraint constraintWithItem:self.sendButton attribute:NSLayoutAttributeTrailing relatedBy:NSLayoutRelationEqual toItem:self.composerBar attribute:NSLayoutAttributeTrailing multiplier:1.0 constant:-10.0],
        [NSLayoutConstraint constraintWithItem:self.sendButton attribute:NSLayoutAttributeCenterY relatedBy:NSLayoutRelationEqual toItem:self.composerBar attribute:NSLayoutAttributeCenterY multiplier:1.0 constant:0.0],
        [NSLayoutConstraint constraintWithItem:self.sendButton attribute:NSLayoutAttributeWidth relatedBy:NSLayoutRelationEqual toItem:nil attribute:NSLayoutAttributeNotAnAttribute multiplier:1.0 constant:72.0],
        [NSLayoutConstraint constraintWithItem:self.sendButton attribute:NSLayoutAttributeHeight relatedBy:NSLayoutRelationEqual toItem:nil attribute:NSLayoutAttributeNotAnAttribute multiplier:1.0 constant:36.0]
    ]];

    [self scrollToBottomAnimated:NO];
}

- (void)registerKeyboardNotifications {
    [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(keyboardWillChange:) name:UIKeyboardWillShowNotification object:nil];
    [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(keyboardWillChange:) name:UIKeyboardWillHideNotification object:nil];
}

- (void)keyboardWillChange:(NSNotification *)note {
    NSDictionary *info = note.userInfo;
    CGRect endFrame = [info[UIKeyboardFrameEndUserInfoKey] CGRectValue];
    NSTimeInterval duration = [info[UIKeyboardAnimationDurationUserInfoKey] doubleValue];
    BOOL hiding = [note.name isEqualToString:UIKeyboardWillHideNotification];
    CGFloat offset = hiding ? 0.0 : -endFrame.size.height;

    self.composerBottomConstraint.constant = offset;
    [UIView animateWithDuration:duration animations:^{
        [self.view layoutIfNeeded];
    } completion:^(BOOL finished) {
        if (!hiding) {
            [self scrollToBottomAnimated:YES];
        }
    }];
}

- (void)loadSavedMessages {
    NSData *data = [[NSUserDefaults standardUserDefaults] dataForKey:kSavedMessagesKey];
    if (data) {
        id parsed = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
        if ([parsed isKindOfClass:[NSArray class]]) {
            self.messages = [parsed mutableCopy];
            return;
        }
    }
    self.messages = [NSMutableArray arrayWithObject:@{
        @"role": @"assistant",
        @"content": @"Welcome to ChatGPT for Legacy iOS (100% OpenRouter Edition). Tap Settings to enter your OpenRouter API key, then tap the model title above to pick any model."
    }];
}

- (void)persistMessages {
    NSData *data = [NSJSONSerialization dataWithJSONObject:self.messages options:0 error:nil];
    if (data) {
        [[NSUserDefaults standardUserDefaults] setObject:data forKey:kSavedMessagesKey];
        [[NSUserDefaults standardUserDefaults] synchronize];
    }
}

- (void)scrollToBottomAnimated:(BOOL)animated {
    if (self.messages.count == 0) return;
    NSIndexPath *last = [NSIndexPath indexPathForRow:(NSInteger)self.messages.count - 1 inSection:0];
    [self.tableView scrollToRowAtIndexPath:last atScrollPosition:UITableViewScrollPositionBottom animated:animated];
}

- (void)handleLongPress:(UILongPressGestureRecognizer *)gesture {
    if (gesture.state != UIGestureRecognizerStateBegan) {
        return;
    }
    CGPoint point = [gesture locationInView:self.tableView];
    NSIndexPath *indexPath = [self.tableView indexPathForRowAtPoint:point];
    if (!indexPath || indexPath.row < 0 || indexPath.row >= (NSInteger)self.messages.count) {
        return;
    }
    id item = self.messages[indexPath.row];
    NSString *text = [item isKindOfClass:[NSDictionary class]] ? (item[@"content"] ?: @"") : [item description];
    if (text.length > 0) {
        [UIPasteboard generalPasteboard].string = text;
    }

    if ([UIAlertController class]) {
        UIAlertController *alert = [UIAlertController alertControllerWithTitle:@"Copied" message:@"Message copied to clipboard." preferredStyle:UIAlertControllerStyleAlert];
        [alert addAction:[UIAlertAction actionWithTitle:@"OK" style:UIAlertActionStyleDefault handler:nil]];
        [self presentViewController:alert animated:YES completion:nil];
    } else {
        UIAlertView *legacyAlert = [[UIAlertView alloc] initWithTitle:@"Copied" message:@"Message copied to clipboard." delegate:nil cancelButtonTitle:@"OK" otherButtonTitles:nil];
        [legacyAlert show];
    }
}

- (void)openModelPicker {
    NSUserDefaults *ud = [NSUserDefaults standardUserDefaults];
    ModelPickerViewController *picker = [[ModelPickerViewController alloc] init];
    picker.delegate = self;
    picker.selectedModelId = self.selectedModelId;
    picker.apiBaseURL = [ud stringForKey:@"or_base_url"] ?: @"https://openrouter.ai/api/v1";
    picker.apiKey = [ud stringForKey:@"or_api_key"] ?: @"";
    UINavigationController *nav = [[UINavigationController alloc] initWithRootViewController:picker];
    nav.modalPresentationStyle = UIModalPresentationFormSheet;
    [self presentViewController:nav animated:YES completion:nil];
}

- (void)modelPickerDidSelectModelId:(NSString *)modelId modelName:(NSString *)modelName {
    self.selectedModelId = modelId;
    self.selectedModelName = modelName;
    [[NSUserDefaults standardUserDefaults] setObject:modelId forKey:kSavedModelIdKey];
    [[NSUserDefaults standardUserDefaults] setObject:modelName forKey:kSavedModelNameKey];
    [[NSUserDefaults standardUserDefaults] synchronize];
    [self refreshModelTitle];
}

- (void)openSettings {
    SettingsViewController *settingsVC = [[SettingsViewController alloc] init];
    settingsVC.delegate = self;
    UINavigationController *nav = [[UINavigationController alloc] initWithRootViewController:settingsVC];
    nav.modalPresentationStyle = UIModalPresentationFormSheet;
    [self presentViewController:nav animated:YES completion:nil];
}

- (void)settingsDidUpdate {
    [self.tableView reloadData];
}

- (void)settingsDidRequestClearHistory {
    [self clearConversation];
}

- (void)clearButtonTapped {
    if ([UIAlertController class]) {
        UIAlertController *alert = [UIAlertController alertControllerWithTitle:@"Clear Chat" message:@"Delete all messages?" preferredStyle:UIAlertControllerStyleAlert];
        [alert addAction:[UIAlertAction actionWithTitle:@"Cancel" style:UIAlertActionStyleCancel handler:nil]];
        [alert addAction:[UIAlertAction actionWithTitle:@"Clear" style:UIAlertActionStyleDestructive handler:^(UIAlertAction * _Nonnull action) {
            [self settingsDidRequestClearHistory];
        }]];
        [self presentViewController:alert animated:YES completion:nil];
    } else {
        [self settingsDidRequestClearHistory];
    }
}

- (void)clearConversation {
    [self.messages removeAllObjects];
    [self persistMessages];
    [self.tableView reloadData];
}

- (BOOL)textFieldShouldReturn:(UITextField *)textField {
    [self sendButtonTapped];
    return YES;
}

- (void)sendButtonTapped {
    if (self.isSending) return;
    NSString *text = [self.inputField.text stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
    if (text.length == 0) return;

    NSUserDefaults *ud = [NSUserDefaults standardUserDefaults];
    NSString *apiKey = [[ud stringForKey:@"or_api_key"] stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]] ?: @"";
    if (apiKey.length == 0) {
        if ([UIAlertController class]) {
            UIAlertController *alert = [UIAlertController alertControllerWithTitle:@"OpenRouter Key Required" message:@"Open Settings and paste your OpenRouter API key (sk-or-v1-...) to start chatting." preferredStyle:UIAlertControllerStyleAlert];
            [alert addAction:[UIAlertAction actionWithTitle:@"Settings" style:UIAlertActionStyleDefault handler:^(UIAlertAction *action) {
                [self openSettings];
            }]];
            [alert addAction:[UIAlertAction actionWithTitle:@"Cancel" style:UIAlertActionStyleCancel handler:nil]];
            [self presentViewController:alert animated:YES completion:nil];
        } else {
            UIAlertView *legacyAlert = [[UIAlertView alloc] initWithTitle:@"OpenRouter Key Required" message:@"Open Settings and paste your OpenRouter API key (sk-or-v1-...) to start chatting." delegate:nil cancelButtonTitle:@"OK" otherButtonTitles:nil];
            [legacyAlert show];
        }
        return;
    }

    self.inputField.text = @"";
    [self.messages addObject:@{@"role": @"user", @"content": text}];
    [self.messages addObject:@{@"role": @"assistant", @"content": @"Thinking..."}];
    [self persistMessages];
    [self.tableView reloadData];
    [self scrollToBottomAnimated:YES];

    NSUInteger replyIndex = self.messages.count - 1;
    self.isSending = YES;
    self.sendButton.enabled = NO;

    NSMutableArray *payloadMessages = [NSMutableArray array];
    NSString *sysPrompt = [[ud stringForKey:@"or_system_prompt"] stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]] ?: @"";
    if (sysPrompt.length > 0) {
        [payloadMessages addObject:@{@"role": @"system", @"content": sysPrompt}];
    }
    for (NSUInteger i = 0; i < replyIndex; i++) {
        NSDictionary *m = self.messages[i];
        if (![m[@"error"] boolValue] && [m[@"content"] length] > 0) {
            [payloadMessages addObject:@{@"role": m[@"role"], @"content": m[@"content"]}];
        }
    }

    NSString *base = [ud stringForKey:@"or_base_url"] ?: @"https://openrouter.ai/api/v1";
    if ([base hasSuffix:@"/"]) {
        base = [base substringToIndex:base.length - 1];
    }
    NSURL *url = [NSURL URLWithString:[base stringByAppendingString:@"/chat/completions"]];
    float temp = [ud objectForKey:@"or_temperature"] ? [ud floatForKey:@"or_temperature"] : 0.7f;

    NSDictionary *bodyDict = @{
        @"model": self.selectedModelId ?: @"openai/gpt-4o-mini",
        @"messages": payloadMessages,
        @"temperature": @(temp),
        @"stream": @NO
    };

    NSData *bodyData = [NSJSONSerialization dataWithJSONObject:bodyDict options:0 error:nil];
    NSMutableURLRequest *req = [NSMutableURLRequest requestWithURL:url];
    req.HTTPMethod = @"POST";
    req.HTTPBody = bodyData;
    req.timeoutInterval = 60.0;
    [req setValue:@"application/json" forHTTPHeaderField:@"Content-Type"];
    [req setValue:[NSString stringWithFormat:@"Bearer %@", apiKey] forHTTPHeaderField:@"Authorization"];
    [req setValue:@"https://github.com/chatgpt-legacy-ios" forHTTPHeaderField:@"HTTP-Referer"];
    [req setValue:@"ChatGPT for Legacy iOS" forHTTPHeaderField:@"X-Title"];

    NSURLSession *session = [NSURLSession sessionWithConfiguration:[NSURLSessionConfiguration defaultSessionConfiguration] delegate:self delegateQueue:nil];
NSURLSessionDataTask *task = [session dataTaskWithRequest:req completionHandler:^(NSData *data, NSURLResponse *response, NSError *error) {
        dispatch_async(dispatch_get_main_queue(), ^{
            self.isSending = NO;
            self.sendButton.enabled = YES;

            NSString *replyText = nil;
            BOOL isErr = NO;

            if (error) {
                replyText = [NSString stringWithFormat:@"Network Error: %@", error.localizedDescription];
                isErr = YES;
            } else if (!data) {
                replyText = @"Empty response from OpenRouter.";
                isErr = YES;
            } else {
                id json = [NSJSONSerialization JSONObjectWithData:data options:0 error:nil];
                if ([json isKindOfClass:[NSDictionary class]]) {
                    NSDictionary *errObj = json[@"error"];
                    if ([errObj isKindOfClass:[NSDictionary class]] && [errObj[@"message"] isKindOfClass:[NSString class]]) {
                        replyText = [NSString stringWithFormat:@"OpenRouter Error: %@", errObj[@"message"]];
                        isErr = YES;
                    } else {
                        NSArray *choices = json[@"choices"];
                        if ([choices isKindOfClass:[NSArray class]] && choices.count > 0) {
                            NSDictionary *msg = choices[0][@"message"];
                            NSString *content = [msg[@"content"] isKindOfClass:[NSString class]] ? msg[@"content"] : @"";
                            if (content.length == 0 && [msg[@"reasoning"] isKindOfClass:[NSString class]]) {
                                content = msg[@"reasoning"];
                            }
                            replyText = content.length > 0 ? content : @"(Empty response)";
                        }
                    }
                }
                if (!replyText) {
                    replyText = @"Could not parse OpenRouter response.";
                    isErr = YES;
                }
            }

            if (replyIndex < self.messages.count) {
                self.messages[replyIndex] = @{
                    @"role": @"assistant",
                    @"content": replyText,
                    @"error": @(isErr)
                };
                [self persistMessages];
                [self.tableView reloadData];
                [self scrollToBottomAnimated:YES];
            }
        });
    }];
    [task resume];
}
- (void)URLSession:(NSURLSession *)session didReceiveChallenge:(NSURLAuthenticationChallenge *)challenge completionHandler:(void (^)(NSURLSessionAuthChallengeDisposition, NSURLCredential *))completionHandler {
    if ([challenge.protectionSpace.authenticationMethod isEqualToString:NSURLAuthenticationMethodServerTrust]) {
        SecTrustRef serverTrust = challenge.protectionSpace.serverTrust;
        NSString *certPath = [[NSBundle mainBundle] pathForResource:@"isrgrootx1" ofType:@"der"];
        if (certPath && serverTrust) {
            NSData *certData = [NSData dataWithContentsOfFile:certPath];
            SecCertificateRef rootCert = SecCertificateCreateWithData(NULL, (__bridge CFDataRef)certData);
            if (rootCert) {
                CFArrayRef certs = CFArrayCreate(NULL, (const void **)&rootCert, 1, &kCFTypeArrayCallBacks);
                SecTrustSetAnchorCertificates(serverTrust, certs);
                SecTrustSetAnchorCertificatesOnly(serverTrust, NO);
                CFRelease(certs);
                CFRelease(rootCert);
            }
        }
        SecTrustResultType result = kSecTrustResultInvalid;
        if (serverTrust && SecTrustEvaluate(serverTrust, &result) == errSecSuccess &&
            (result == kSecTrustResultUnspecified || result == kSecTrustResultProceed)) {
            completionHandler(NSURLSessionAuthChallengeUseCredential, [NSURLCredential credentialForTrust:serverTrust]);
            return;
        }
    }
    completionHandler(NSURLSessionAuthChallengePerformDefaultHandling, nil);
}

- (NSInteger)tableView:(UITableView *)tableView numberOfRowsInSection:(NSInteger)section {
    return (NSInteger)self.messages.count;
}

- (CGFloat)tableView:(UITableView *)tableView heightForRowAtIndexPath:(NSIndexPath *)indexPath {
    if ([UIAlertController class]) {
        return UITableViewAutomaticDimension;
    }
    NSDictionary *msg = self.messages[(NSUInteger)indexPath.row];
    NSString *text = msg[@"content"] ?: @"";
    CGFloat maxTextWidth = MAX(140.0, tableView.bounds.size.width - 106.0);
    CGRect rect = [text boundingRectWithSize:CGSizeMake(maxTextWidth, CGFLOAT_MAX)
                                     options:NSStringDrawingUsesLineFragmentOrigin | NSStringDrawingUsesFontLeading
                                  attributes:@{NSFontAttributeName: [UIFont systemFontOfSize:16.0]}
                                     context:nil];
    return ceil(rect.size.height) + 34.0;
}

- (UITableViewCell *)tableView:(UITableView *)tableView cellForRowAtIndexPath:(NSIndexPath *)indexPath {
    ChatBubbleCell *cell = [tableView dequeueReusableCellWithIdentifier:@"BubbleCell" forIndexPath:indexPath];
    NSDictionary *msg = self.messages[(NSUInteger)indexPath.row];
    BOOL blueTheme = [[NSUserDefaults standardUserDefaults] integerForKey:@"or_bubble_theme"] == 1;
    [cell configureWithRole:msg[@"role"] ?: @"assistant"
                       text:msg[@"content"] ?: @""
                  blueTheme:blueTheme
                    isError:[msg[@"error"] boolValue]];
    return cell;
}

@end
