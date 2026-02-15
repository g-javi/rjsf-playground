import { ChangeEvent, FocusEvent, useEffect, useMemo, useState } from "react";
import MenuItem from "@mui/material/MenuItem";
import TextField, { TextFieldProps } from "@mui/material/TextField";
import {
    ariaDescribedByIds,
    enumOptionsIndexForValue,
    enumOptionsValueForIndex,
    labelValue,
    FormContextType,
    RJSFSchema,
    StrictRJSFSchema,
    WidgetProps,
    UiSchema,
    EnumOptionsType,
} from "@rjsf/utils";
import { Autocomplete, AutocompleteProps, CircularProgress, LinearProgress } from "@mui/material";

/** The `SelectWidget` is a widget for rendering dropdowns.
 *  It is typically used with string properties constrained with enum options.
 *
 * @param props - The `WidgetProps` for this component
 */
export default function CumstomSelectWidget<
    T = any,
    S extends StrictRJSFSchema = RJSFSchema,
    F extends FormContextType = any,
>({
    schema,
    id,
    name, // remove this from textFieldProps
    htmlName,
    options,
    label,
    hideLabel,
    required,
    disabled,
    placeholder,
    readonly,
    value,
    multiple,
    autofocus,
    onChange,
    onBlur,
    onFocus,
    errorSchema,
    rawErrors = [],
    registry,
    uiSchema,
    hideError,
    ...textFieldProps
}: WidgetProps<T, S, F>) {
    const { enumOptions: schemaOptions, enumDisabled, emptyValue: optEmptyVal, additionalProps} = options;
    console.log(options)
    const [enumOptions, setEnumOptions] = useState<EnumOptionsType<S>[] | undefined>(schemaOptions);
    // const [loading, setLoading] = useState(true);


    multiple = typeof multiple === "undefined" ? false : !!multiple;

    const emptyValue = multiple ? [] : "";
    const isEmpty =
        typeof value === "undefined" ||
        (multiple && value.length < 1) ||
        (!multiple && value === emptyValue);

    const _onChange = ({ target: { value } }: ChangeEvent<{ value: string }>) =>
        onChange(enumOptionsValueForIndex<S>(value, enumOptions, optEmptyVal));
    const _onBlur = ({ target }: FocusEvent<HTMLInputElement>) =>
        onBlur(
            id,
            enumOptionsValueForIndex<S>(
                target && target.value,
                enumOptions,
                optEmptyVal,
            ),
        );
    const _onFocus = ({ target }: FocusEvent<HTMLInputElement>) =>
        onFocus(
            id,
            enumOptionsValueForIndex<S>(
                target && target.value,
                enumOptions,
                optEmptyVal,
            ),
        );
    const selectedIndexes = enumOptionsIndexForValue<S>(
        value,
        enumOptions,
        multiple,
    );
    const {
        InputLabelProps,
        SelectProps,
        autocomplete,
        ...textFieldRemainingProps
    } = textFieldProps;
    const showPlaceholderOption = !multiple && schema.default === undefined;



    useEffect(() => {

        let mounted = true;
        const { url, labelAttribute, valueAttribute } = options;
        if (url) {
            fetch(url)
                .then(async (a) => {
                    const result = await a.json();


                    if (mounted) {
                        setEnumOptions(result.map((entry: { [labelAttribute]: string, [valueAttribute]: string }) => {
                            return {
                                label: entry[labelAttribute],
                                value: entry[valueAttribute],
                            };
                        }))
                    }
                })
                .catch((e) => {
                    console.error(e);
                });
        }

        return () => {
            mounted = false;
        }
    }, [options]);

    const [_open, _setOpen] = useState(false);
    const [_options, _setOptions] = useState<readonly { label: string, value: string }[]>([]);
    const [_loading, _setLoading] = useState(false);

    const handleOpen = () => {
        _setOpen(true);
        (async () => {
            _setLoading(true);

            const { url, labelAttribute, valueAttribute } = options;
            if (url) {
                fetch(url)
                    .then(async (a) => {
                        const result = await a.json();

                        const data = result.map((entry: { [labelAttribute]: string, [valueAttribute]: string }) => {
                            return {
                                label: entry[labelAttribute],
                                value: entry[valueAttribute],
                            };
                        });

                        console.log(data)


                        setEnumOptions(data)

                        _setOptions(data);
                        _setLoading(false);

                    })
                    .catch((e) => {
                        console.error(e);
                    });
            }


        })();
    };

    const handleClose = () => {
        _setOpen(false);
    };

    return (
        <>
            <Autocomplete
                // multiple
                limitTags={2}
                open={_open}
                onOpen={handleOpen}
                onClose={handleClose}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                getOptionLabel={(option) => option.label}
                options={_options}
                loading={_loading}
                getOptionKey={(option) => option.value}
                onChange={(_event, value) => {

                    
                    onChange(Array.isArray(value) ? value.map(entry => entry.value) : value?.value);
                    // console.log(
                    // enumOptionsValueForIndex<S>(
                    //     value?.value,
                    //     _options,
                    //     optEmptyVal,
                    // )
                    // )
                }}

                onBlur={(_event, value) => {

                    
                    onBlur(id, undefined);
                    // console.log(
                    // enumOptionsValueForIndex<S>(
                    //     value?.value,
                    //     _options,
                    //     optEmptyVal,
                    // )
                    // )
                }}

                onFocus={() => {
                    onFocus(id, undefined)
                }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    id={id}
                    name={htmlName || id}
                    label={labelValue(label || undefined, hideLabel, undefined)}
                    required={required}
                    disabled={disabled || readonly}
                    autoFocus={autofocus}
                    autoComplete={autocomplete}
                    placeholder={placeholder}
                    error={rawErrors.length > 0}
                    // onChange={_onChange}
                    // onBlur={_onBlur}
                    // onFocus={_onFocus}
                    {...(textFieldRemainingProps as TextFieldProps)}
                    // select
                    slotProps={{
                        input: {
                            ...params.InputProps,
                            endAdornment: (
                                <>
                                    {_loading ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                </>
                            ),
                        },
                        select: {
                            ...SelectProps,
                            multiple,
                        },
                        inputLabel: {
                            ...InputLabelProps,
                        },
                    }}
                />
            )}
                {...(additionalProps)}

            />
            {/* <TextField

                id={id}
                name={htmlName || id}
                label={labelValue(label || undefined, hideLabel, undefined)}
                value={
                    !isEmpty && typeof selectedIndexes !== "undefined"
                        ? selectedIndexes
                        : emptyValue
                }
                required={required}
                disabled={disabled || readonly}
                autoFocus={autofocus}
                autoComplete={autocomplete}
                placeholder={placeholder}
                error={rawErrors.length > 0}
                onChange={_onChange}
                onBlur={_onBlur}
                onFocus={_onFocus}
                {...(textFieldRemainingProps as TextFieldProps)}
                select // Apply this and the following props after the potential overrides defined in textFieldProps
                slotProps={{
                    select: {
                        ...SelectProps,
                        multiple,
                    },
                    inputLabel: {
                        ...InputLabelProps,
                        shrink: !isEmpty,
                    }
                }
                }
                aria-describedby={ariaDescribedByIds(id)}
            >
                {showPlaceholderOption && <MenuItem value="">{placeholder}</MenuItem>}
                {Array.isArray(enumOptions) &&
                    enumOptions.map(({ value, label }, i: number) => {
                        const disabled: boolean =
                            Array.isArray(enumDisabled) && enumDisabled.indexOf(value) !== -1;
                        return (
                            <MenuItem key={i} value={String(i)} disabled={disabled}>
                                {label}
                            </MenuItem>
                        );
                    })}
            </TextField> */}
            {/* <LinearProgress variant="indeterminate" /> */}

        </>
    );
}
