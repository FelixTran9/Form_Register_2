function Validator(formSelector) {
    var _this = this;
    var formRules = {};

    // Lấy ra thằng cha của Container
    function getParent(element, selector) {
        while (element.parentElement) {
            if (element.parentElement.matches(selector)) {
                return element.parentElement;
            }
            element = element.parentElement;
        }
    }

    /**
     * Quy ước tạo rule:
     * - Nếu có lỗi thì return `Error message`
     * - Nếu không thì return `Undefined`
     */
    var validatorRules = {
        required: function(value) {
            return value ? undefined : 'Vui lòng nhập trường này';
        },
        email: function(value) {
            var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return regex.test(value) ? undefined : 'Vui lòng nhập email hợp lệ';
        },
        min: function(min) {
            return function(value) {
                return value.length >= min ? undefined : `Vui lòng nhập ít nhất ${min} ký tự`;
            };
        },
        max: function(max) {
            return function(value) {
                return value.length <= max ? undefined : `Vui lòng nhập tối đa ${max} ký tự`;
            };
        },
    };

    // Lấy ra form element trong DOM theo `formSelector`
    var formElement = document.querySelector(formSelector);

    // Chỉ xử lý khi có element trong DOM
    if (formElement) {
        var inputs = formElement.querySelectorAll('[name][rules]');

        for (var input of inputs) {
            var rules = input.getAttribute('rules').split('|');
            for (var rule of rules) {
                var ruleInfo;
                var isRuleHasValue = rule.includes(':');

                // Xử lý quy tắc có tham số, ví dụ: "min:6"
                if (isRuleHasValue) {
                    ruleInfo = rule.split(':');
                    rule = ruleInfo[0];
                }

                var ruleFunc = validatorRules[rule];

                if (isRuleHasValue && ruleFunc) {
                    ruleFunc = ruleFunc(parseInt(ruleInfo[1]));
                }

                if (ruleFunc) {
                    if (Array.isArray(formRules[input.name])) {
                        formRules[input.name].push(ruleFunc);
                    } else {
                        formRules[input.name] = [ruleFunc];
                    }
                }
            }

            // Lắng nghe các sự kiện để validate (blur, change, input)
            input.onblur = handleValidate;
            input.oninput = handleClearError;
            if (input.type === 'radio' || input.type === 'checkbox') {
                input.onchange = handleValidate;
            }
        }

        // Hàm thực hiện validate
        function handleValidate(event) {
            var input = event.target;
            var rules = formRules[input.name];
            var errorMessage;

            // Xử lý giá trị cho radio/checkbox
            var value = input.value;
            if (input.type === 'radio' || input.type === 'checkbox') {
                var checkedInput = formElement.querySelector(`input[name="${input.name}"]:checked`);
                value = checkedInput ? checkedInput.value : '';
            }

            // Tìm lỗi đầu tiên
            for (var rule of rules) {
                errorMessage = rule(value);
                if (errorMessage) break;
            }

            // Hiển thị hoặc xóa lỗi trên UI
            var formGroup = getParent(input, '.form-group');
            if (formGroup) {
                var formMessage = formGroup.querySelector('.form-message');
                if (errorMessage) {
                    formGroup.classList.add('invalid');
                    if (formMessage) {
                        formMessage.innerText = errorMessage;
                    }
                } else {
                    formGroup.classList.remove('invalid');
                    if (formMessage) {
                        formMessage.innerText = '';
                    }
                }
            }

            return !errorMessage; // Trả về true nếu hợp lệ, false nếu có lỗi
        }

        // Hàm clear message lỗi
        function handleClearError(event) {
            var formGroup = getParent(event.target, '.form-group');
            if (formGroup && formGroup.classList.contains('invalid')) {
                formGroup.classList.remove('invalid');
                var formMessage = formGroup.querySelector('.form-message');
                if (formMessage) {
                    formMessage.innerText = '';
                }
            }
        }

        // Xử lý hành vi submit form
        formElement.onsubmit = function(e) {
            e.preventDefault();

            var inputs = formElement.querySelectorAll('[name][rules]');
            var isValid = true;

            for (var input of inputs) {
                if (!handleValidate({ target: input })) {
                    isValid = false;
                }
            }

            // Khi không có lỗi, thu thập dữ liệu và gọi callback
            if (isValid) {
                var enableInputs = formElement.querySelectorAll('[name]:not([disabled])');
                var formValues = Array.from(enableInputs).reduce(function(values, input) {
                    switch (input.type) {
                        case 'radio':
                            if (input.checked) {
                                values[input.name] = input.value;
                            }
                            break;
                        case 'checkbox':
                            if (input.checked) {
                                if (!values[input.name]) {
                                    values[input.name] = [];
                                }
                                values[input.name].push(input.value);
                            }
                            break;
                        default:
                            values[input.name] = input.value;
                            break;
                    }
                    return values;
                }, {});

                // Gọi callback nếu tồn tại
                if (typeof _this.onSubmit === 'function') {
                    _this.onSubmit(formValues);
                } else {
                    // Không gọi formElement.submit() để tránh lỗi 405
                    console.log('No onSubmit callback provided. Form data:', formValues);
                }
            }
        };
    }

    // Trả về đối tượng Validator
    return {
        onsubmit: function(callback) {
            _this.onSubmit = callback;
        }
    };
}


















// // Cập nhập lại

// function Validator(formSelector) {
//     // Lấy ra thằng cha của Container
//     function getParent(element, selector) {
//         while (element.parentElement) {
//             if (element.parentElement.matches(selector)) {
//                 return element.parentElement;
//             }
//             element = element.parentElement;
//         }
//     }

//     /**
//      * Quy ước tạo rule:
//      * - Nếu có lỗi thì return `Error message`
//      * - Nếu không thì return `Undefined`
//      */
//     var formRules = {};
//     var validatorRules = {
//         required: function(value) {
//             return value ? undefined : 'Vui lòng nhập trường này';
//         },
//         email: function(value) {
//             var regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//             return regex.test(value) ? undefined : 'Vui lòng nhập email';
//         },
//         min: function(min) {
//             return function(value) {
//                 return value.length >= min ? undefined : `Vui lòng nhập ít nhất ${min} ký tự`;
//             };
//         },
//         max: function(max) {
//             return function(value) {
//                 return value.length <= max ? undefined : `Vui lòng nhập tối đa ${max} ký tự`;
//             };
//         },
//     };

//     // Lưu callback onsubmit
//     var onSubmitCallback;

//     // Lấy ra form element trong DOM theo `formSelector`
//     var formElement = document.querySelector(formSelector);

//     // Chỉ xử lý khi có element trong DOM
//     if (formElement) {
//         var inputs = formElement.querySelectorAll('[name][rules]');

//         for (var input of inputs) {
//             var rules = input.getAttribute('rules').split('|');
//             for (var rule of rules) {
//                 var ruleInfo;
//                 var isRuleHasValue = rule.includes(':');

//                 // Xử lý quy tắc có tham số, ví dụ: "min:6"
//                 if (isRuleHasValue) {
//                     ruleInfo = rule.split(':');
//                     rule = ruleInfo[0];
//                 }

//                 var ruleFunc = validatorRules[rule];

//                 if (isRuleHasValue) {
//                     ruleFunc = ruleFunc(parseInt(ruleInfo[1]));
//                 }

//                 if (Array.isArray(formRules[input.name])) {
//                     formRules[input.name].push(ruleFunc);
//                 } else {
//                     formRules[input.name] = [ruleFunc];
//                 }
//             }

//             // Lắng nghe các sự kiện để validate (blur, change, ...)
//             input.onblur = handleValidate;
//             input.oninput = handleClearError;
//             if (input.type === 'radio' || input.type === 'checkbox') {
//                 input.onchange = handleValidate;
//             }
//         }

//         // Hàm thực hiện validate
//         function handleValidate(event) {
//             var input = event.target;
//             var rules = formRules[input.name];
//             var errorMessage;

//             // Xử lý giá trị cho radio/checkbox
//             var value = input.value;
//             if (input.type === 'radio' || input.type === 'checkbox') {
//                 var checkedInput = formElement.querySelector(`input[name="${input.name}"]:checked`);
//                 value = checkedInput ? checkedInput.value : '';
//             }

//             // Tìm lỗi đầu tiên
//             for (var rule of rules) {
//                 errorMessage = rule(value);
//                 if (errorMessage) break;
//             }

//             // Hiển thị hoặc xóa lỗi trên UI
//             var formGroup = getParent(input, '.form-group');
//             if (formGroup) {
//                 var formMessage = formGroup.querySelector('.form-message');
//                 if (errorMessage) {
//                     formGroup.classList.add('invalid');
//                     if (formMessage) {
//                         formMessage.innerText = errorMessage;
//                     }
//                 } else {
//                     formGroup.classList.remove('invalid');
//                     if (formMessage) {
//                         formMessage.innerText = '';
//                     }
//                 }
//             }

//             return !errorMessage; // Trả về true nếu hợp lệ, false nếu có lỗi
//         }

//         // Hàm clear message lỗi
//         function handleClearError(event) {
//             var formGroup = getParent(event.target, '.form-group');
//             if (formGroup && formGroup.classList.contains('invalid')) {
//                 formGroup.classList.remove('invalid');
//                 var formMessage = formGroup.querySelector('.form-message');
//                 if (formMessage) {
//                     formMessage.innerText = '';
//                 }
//             }
//         }

//         // Xử lý hành vi submit form
//         formElement.onsubmit = function(e) {
//             e.preventDefault();

//             var inputs = formElement.querySelectorAll('[name][rules]');
//             var isValid = true;

//             for (var input of inputs) {
//                 if (!handleValidate({ target: input })) {
//                     isValid = false;
//                 }
//             }

//             // Khi không có lỗi, thu thập dữ liệu và gọi callback
//             if (isValid) {
//                 var enableInputs = formElement.querySelectorAll('[name]:not([disabled])');
//                 var formValues = Array.from(enableInputs).reduce(function(values, input) {
//                     switch (input.type) {
//                         case 'radio':
//                             if (input.checked) {
//                                 values[input.name] = input.value;
//                             }
//                             break;
//                         case 'checkbox':
//                             if (input.checked) {
//                                 if (!values[input.name]) {
//                                     values[input.name] = [];
//                                 }
//                                 values[input.name].push(input.value);
//                             }
//                             break;
//                         default:
//                             values[input.name] = input.value;
//                             break;
//                     }
//                     return values;
//                 }, {});

//                 // Gọi callback nếu tồn tại
//                 if (typeof onSubmitCallback === 'function') {
//                     onSubmitCallback(formValues);
//                 } else {
//                     formElement.submit(); // Submit form nếu không có callback
//                 }
//             }
//         };
//     }

//     // Trả về đối tượng Validator
//     return {
//         onsubmit: function(callback) {
//             onSubmitCallback = callback;
//         }
//     };
// }